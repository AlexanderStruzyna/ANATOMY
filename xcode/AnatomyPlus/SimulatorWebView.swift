//  SimulatorWebView.swift
//  Shows the simulators bundled in the "web" folder, served from app://local/
//  so ES modules and model downloads work like on the website.

import SwiftUI
import WebKit
import UniformTypeIdentifiers

final class LocalFiles: NSObject, WKURLSchemeHandler {
    let root = Bundle.main.resourceURL!.appendingPathComponent("web")
    let types = ["html": "text/html", "js": "text/javascript", "mjs": "text/javascript",
                 "css": "text/css", "json": "application/json", "svg": "image/svg+xml",
                 "wasm": "application/wasm", "png": "image/png", "jpg": "image/jpeg",
                 "jpeg": "image/jpeg", "webp": "image/webp", "woff2": "font/woff2", "ttf": "font/ttf"]

    // Files are read off the main thread, so taps, scrolling and the 3D view never wait on a big model file
    // (several are 5-10 MB). The app's files never change while it runs, so WebKit may keep them in memory.
    private let queue = DispatchQueue(label: "app.local.files", qos: .userInitiated, attributes: .concurrent)
    private var stopped = Set<ObjectIdentifier>()   // touched only on the main thread

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else { return }
        let id = ObjectIdentifier(task)
        stopped.remove(id)
        let root = self.root, types = self.types
        queue.async { [weak self] in
            var path = url.path.removingPercentEncoding ?? url.path
            if path.isEmpty || path.hasSuffix("/") { path += "index.html" }
            var file = root.appendingPathComponent(path)
            var isDir: ObjCBool = false
            if FileManager.default.fileExists(atPath: file.path, isDirectory: &isDir), isDir.boolValue {
                file = file.appendingPathComponent("index.html")
            }
            let data = try? Data(contentsOf: file, options: .mappedIfSafe)
            let ext = file.pathExtension.lowercased()
            let mime = types[ext] ?? UTType(filenameExtension: ext)?.preferredMIMEType ?? "application/octet-stream"
            DispatchQueue.main.async {
                guard let self = self, !self.stopped.contains(id) else { return }
                guard let data = data else {
                    task.didReceive(HTTPURLResponse(url: url, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: nil)!)
                    task.didFinish()
                    return
                }
                let headers = ["Content-Type": mime, "Content-Length": "\(data.count)",
                               "Access-Control-Allow-Origin": "*", "Cache-Control": "max-age=31536000"]
                task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: headers)!)
                task.didReceive(data)
                task.didFinish()
            }
        }
    }
    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) { stopped.insert(ObjectIdentifier(task)) }
}

/// Receives messages from the page (settings.js gear -> App icon, Manage subscription, Restore purchases).
final class PageBridge: NSObject, WKScriptMessageHandler {
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        if m.name == "subscription", let action = m.body as? String {
            Task { @MainActor in
                if action == "manage" { await SubscriptionStore.shared.manage() }
                else if action == "restore" { await SubscriptionStore.shared.restore() }
            }
            return
        }
        #if os(iOS)
        if m.name == "setAppIcon", let id = m.body as? String {
            // "brain" = main icon. "heart" = alternate icon set named AppIconHeart in Assets.
            let name: String? = (id == "heart") ? "AppIconHeart" : nil
            DispatchQueue.main.async {
                if UIApplication.shared.supportsAlternateIcons {
                    UIApplication.shared.setAlternateIconName(name)
                }
            }
        }
        #endif
    }
}

/// Keeps every tap working inside the app:
/// - links to other pages of the app stay in the app; a folder link without its trailing "/" gets one,
///   so the page's own files (./core.js and so on) load from the right folder
/// - links to websites (image sources, Wikimedia, terms, mail) open in Safari / the browser instead of
///   replacing the simulator with no way back, including target="_blank" links and window.open(),
///   which a plain web view silently ignores
/// - alert / confirm / prompt boxes show as native dialogs (a plain web view drops them, and confirm() answers "Cancel")
final class SimDelegate: NSObject, WKNavigationDelegate, WKUIDelegate {
    static let shared = SimDelegate()

    private func isInApp(_ url: URL) -> Bool {
        let s = url.scheme?.lowercased() ?? ""
        return s == "app" || s == "about" || s == "blob" || s == "data" || s == "javascript"
    }

    private func openOutside(_ url: URL) {
        DispatchQueue.main.async {
            #if os(iOS)
            UIApplication.shared.open(url)
            #else
            NSWorkspace.shared.open(url)
            #endif
        }
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { return decisionHandler(.allow) }
        let mainFrame = action.targetFrame?.isMainFrame ?? true
        if !isInApp(url) {
            // pages embedded in a frame may load from the web; anything that would replace the app goes to the browser
            if mainFrame { openOutside(url); return decisionHandler(.cancel) }
            return decisionHandler(.allow)
        }
        // (URLComponents keeps the trailing "/", which URL.path drops)
        if url.scheme?.lowercased() == "app", mainFrame,
           var c = URLComponents(url: url, resolvingAgainstBaseURL: false),
           !c.path.isEmpty, !c.path.hasSuffix("/"), !(c.path.split(separator: "/").last ?? "").contains(".") {
            c.path += "/"
            if let fixed = c.url { webView.load(URLRequest(url: fixed)); return decisionHandler(.cancel) }
        }
        decisionHandler(.allow)
    }

    // target="_blank" links and window.open(): app pages open in place, websites in the browser
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = action.request.url {
            if isInApp(url) { webView.load(action.request) } else { openOutside(url) }
        }
        return nil
    }

    #if os(iOS)
    private func present(_ alert: UIAlertController, otherwise fallback: () -> Void) {
        let scene = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first
        var top = scene?.windows.first(where: { $0.isKeyWindow })?.rootViewController ?? scene?.windows.first?.rootViewController
        while let p = top?.presentedViewController { top = p }
        guard let vc = top else { return fallback() }
        vc.present(alert, animated: true)
    }

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
        present(a) { completionHandler() }
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(false) })
        a.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
        present(a) { completionHandler(false) }
    }

    func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String, defaultText: String?,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
        let a = UIAlertController(title: nil, message: prompt, preferredStyle: .alert)
        a.addTextField { $0.text = defaultText }
        a.addAction(UIAlertAction(title: "Cancel", style: .cancel) { _ in completionHandler(nil) })
        a.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(a.textFields?.first?.text) })
        present(a) { completionHandler(nil) }
    }
    #else
    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let a = NSAlert(); a.messageText = message; a.addButton(withTitle: "OK"); a.runModal(); completionHandler()
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let a = NSAlert(); a.messageText = message; a.addButton(withTitle: "OK"); a.addButton(withTitle: "Cancel")
        completionHandler(a.runModal() == .alertFirstButtonReturn)
    }

    func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String, defaultText: String?,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
        let a = NSAlert(); a.messageText = prompt; a.addButton(withTitle: "OK"); a.addButton(withTitle: "Cancel")
        let field = NSTextField(frame: NSRect(x: 0, y: 0, width: 260, height: 24)); field.stringValue = defaultText ?? ""
        a.accessoryView = field
        completionHandler(a.runModal() == .alertFirstButtonReturn ? field.stringValue : nil)
    }
    #endif
}

func makeSimWebView() -> WKWebView {
    let config = WKWebViewConfiguration()
    config.setURLSchemeHandler(LocalFiles(), forURLScheme: "app")
    let bridge = PageBridge()
    config.userContentController.add(bridge, name: "setAppIcon")
    config.userContentController.add(bridge, name: "subscription")
    config.preferences.javaScriptCanOpenWindowsAutomatically = true
    #if os(iOS)
    config.allowsInlineMediaPlayback = true
    config.mediaTypesRequiringUserActionForPlayback = []
    #endif
    let web = WKWebView(frame: .zero, configuration: config)
    web.navigationDelegate = SimDelegate.shared
    web.uiDelegate = SimDelegate.shared
    web.allowsBackForwardNavigationGestures = true   // swipe from the left edge goes back a page
    if #available(iOS 16.4, macOS 13.3, *) { web.isInspectable = true }   // Safari > Develop for debugging
    web.load(URLRequest(url: URL(string: "app://local/index.html")!))
    return web
}

#if os(iOS)
struct SimulatorWebView: UIViewRepresentable {
    func makeUIView(context: Context) -> WKWebView {
        let web = makeSimWebView()
        // the view sits inside the safe area (ContentView), so nothing hides under the notch,
        // Dynamic Island or home bar, where iPhone keeps taps for itself
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.isOpaque = false
        web.backgroundColor = UIColor(red: 0.039, green: 0.043, blue: 0.051, alpha: 1)
        return web
    }
    func updateUIView(_ view: WKWebView, context: Context) {}
}
#else
struct SimulatorWebView: NSViewRepresentable {
    func makeNSView(context: Context) -> WKWebView { makeSimWebView() }
    func updateNSView(_ view: WKWebView, context: Context) {}
}
#endif

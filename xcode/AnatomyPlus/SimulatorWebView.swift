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

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else { return }
        var path = url.path.removingPercentEncoding ?? url.path
        if path.isEmpty || path.hasSuffix("/") { path += "index.html" }
        var file = root.appendingPathComponent(path)
        var isDir: ObjCBool = false
        if FileManager.default.fileExists(atPath: file.path, isDirectory: &isDir), isDir.boolValue {
            file = file.appendingPathComponent("index.html")
        }
        guard let data = try? Data(contentsOf: file) else {
            task.didReceive(HTTPURLResponse(url: url, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: nil)!)
            task.didFinish()
            return
        }
        let ext = file.pathExtension.lowercased()
        let mime = types[ext] ?? UTType(filenameExtension: ext)?.preferredMIMEType ?? "application/octet-stream"
        let headers = ["Content-Type": mime, "Content-Length": "\(data.count)",
                       "Access-Control-Allow-Origin": "*", "Cache-Control": "no-cache"]
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: headers)!)
        task.didReceive(data)
        task.didFinish()
    }
    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

/// Receives messages from the page (settings.js gear -> App icon).
final class PageBridge: NSObject, WKScriptMessageHandler {
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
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

func makeSimWebView() -> WKWebView {
    let config = WKWebViewConfiguration()
    config.setURLSchemeHandler(LocalFiles(), forURLScheme: "app")
    config.userContentController.add(PageBridge(), name: "setAppIcon")
    #if os(iOS)
    config.allowsInlineMediaPlayback = true
    config.mediaTypesRequiringUserActionForPlayback = []
    #endif
    let web = WKWebView(frame: .zero, configuration: config)
    if #available(iOS 16.4, macOS 13.3, *) { web.isInspectable = true }   // Safari > Develop for debugging
    web.load(URLRequest(url: URL(string: "app://local/index.html")!))
    return web
}

#if os(iOS)
struct SimulatorWebView: UIViewRepresentable {
    func makeUIView(context: Context) -> WKWebView {
        let web = makeSimWebView()
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.isOpaque = false
        web.backgroundColor = .black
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

//  ContentView.swift
//  Paywall first (Monthly / Yearly auto-renewing subscription, 3-day free trial for new subscribers),
//  then the simulators. StoreKit 2 only; our own paywall loads the plans, shows live prices, trial,
//  renewal terms, Subscribe and Restore Purchases, and reports every App Store answer.

import SwiftUI
import StoreKit

// MARK: - Subscription state

/// Who may use the app. Access = a verified, not refunded, current transaction for one of our
/// two subscriptions (StoreKit lists grace-period subscriptions here too, and drops expired,
/// refunded and revoked ones). Works offline: StoreKit keeps signed transactions on the device.
@MainActor
final class SubscriptionStore: ObservableObject {
    static let shared = SubscriptionStore()

    static let groupID = "22691653"   // App Store Connect subscription group "Anatomy+ Access"
    static let productIDs: Set<String> = ["com.evbohealth.anatomy.monthly", "com.evbohealth.anatomy.yearly"]
    static let termsURL = URL(string: "https://alexanderstruzyna.github.io/ANATOMY/terms.html")!
    static let privacyURL = URL(string: "https://alexanderstruzyna.github.io/ANATOMY/privacy.html")!
    static let manageURL = URL(string: "https://apps.apple.com/account/subscriptions")!

    @Published private(set) var hasAccess = false
    @Published private(set) var checked = false        // false until the first check finishes (shows a spinner)
    @Published var notice: String?                      // message box: pending approval, failed purchase, restore result
    /// Small grey status line under the paywall text: what the App Store last told the app.
    /// Shows what went wrong if a purchase does not unlock the app.
    @Published private(set) var statusLine = ""
    private var lastEvent = "no purchase yet"
    private var lastCheck = ""
    private var productsInfo = "plans not checked"

    /// Loads our plans straight from the App Store so the status line says whether they arrived.
    /// No plans usually means App Store Connect is not ready: Paid Apps agreement, tax or banking
    /// not active, or the subscriptions are missing information.
    /// Loads our plans straight from the App Store (cheapest first). The status line says whether they
    /// arrived; the paywall shows the error and a Try again button when they did not. No plans usually
    /// means App Store Connect is not ready (agreement, tax/banking, or plan information missing).
    func loadProducts() async -> (products: [Product], error: String?) {
        do {
            let products = try await Product.products(for: Self.productIDs).sorted { $0.price < $1.price }
            productsInfo = products.isEmpty
                ? "0 plans from App Store"
                : "plans: " + products.map { "\($0.id.split(separator: ".").last ?? "") \($0.displayPrice)" }
                    .joined(separator: ", ")
            note()
            return (products, products.isEmpty
                    ? "The subscription plans could not be loaded from the App Store. Please check your internet connection and try again."
                    : nil)
        } catch {
            productsInfo = "plans error: \(error.localizedDescription)"
            note()
            return ([], "Could not reach the App Store to load the subscription plans: \(error.localizedDescription)")
        }
    }

    func purchaseStarted(_ product: Product) {
        note("buying \(product.id)")
    }

    static var buildLabel: String {
        let v = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "?"
        let b = Bundle.main.object(forInfoDictionaryKey: "CFBundleVersion") as? String ?? "?"
        return "v\(v) (\(b))"
    }

    private func note(_ event: String? = nil) {
        if let event { lastEvent = event }
        statusLine = "\(Self.buildLabel) · \(productsInfo) · \(lastEvent) · \(lastCheck)"
    }

    /// One of our subscriptions: listed product ID, or any product in our subscription group
    /// (so a product ID that differs slightly in App Store Connect still unlocks).
    static func ours(_ t: StoreKit.Transaction) -> Bool {
        productIDs.contains(t.productID) || t.subscriptionGroupID == groupID
    }

    private static func short(_ d: Date?) -> String {
        guard let d else { return "none" }
        let f = DateFormatter(); f.dateStyle = .short; f.timeStyle = .short
        return f.string(from: d)
    }

    private var updates: Task<Void, Never>?

    /// End date of the newest verified purchase seen on this device. StoreKit (above all in TestFlight
    /// and the sandbox) can take a while to list a brand-new purchase in currentEntitlements, so a
    /// verified transaction we have just received unlocks the app by itself until that date.
    private var grantedUntil: Date? {
        get { UserDefaults.standard.object(forKey: "anatomyGrantedUntil") as? Date }
        set { UserDefaults.standard.set(newValue, forKey: "anatomyGrantedUntil") }
    }

    private init() {
        // Purchases that finish outside the paywall: renewals, Ask to Buy approvals, purchases on
        // another device, offer codes, refunds. Each is finished so StoreKit stops re-sending it.
        updates = Task { [weak self] in
            for await result in Transaction.updates {
                if case .verified(let transaction) = result {
                    await self?.note("update \(transaction.productID)")
                    await self?.apply(transaction)
                    await transaction.finish()
                }
                await self?.refresh()
            }
        }
        Task { await refresh() }
    }

    /// Unlocks (or, for a refund/revocation, locks) straight from one verified transaction.
    private func apply(_ t: StoreKit.Transaction) {
        guard Self.ours(t) else {
            note("bought \(t.productID), group \(t.subscriptionGroupID ?? "none") not ours")
            return
        }
        if t.revocationDate != nil {
            grantedUntil = nil
            hasAccess = false
            return
        }
        // a subscription always has an end date; allow a day if StoreKit leaves it out
        let end = t.expirationDate ?? Date().addingTimeInterval(86_400)
        if end > Date() {
            if (grantedUntil ?? .distantPast) < end { grantedUntil = end }
            hasAccess = true
            checked = true
        }
    }

    func refresh() async {
        var active = false
        var seen: [String] = []
        for await result in Transaction.currentEntitlements {
            // unverified = tampered or not signed by the App Store: never grants access
            guard case .verified(let t) = result else { seen.append("unverified"); continue }
            seen.append("\(t.productID.split(separator: ".").last ?? "") to \(Self.short(t.expirationDate))")
            if Self.ours(t), t.revocationDate == nil, !t.isUpgraded {
                if let end = t.expirationDate, end < Date() {
                    // StoreKit keeps billing-grace-period subscriptions in currentEntitlements past their
                    // expiration date; anything else past its date is no longer active.
                    if await subscribedPerStatus() { active = true }
                } else {
                    active = true
                }
            }
        }
        // second source: the subscription group's status (also fills in when currentEntitlements lags)
        if !active, await subscribedPerStatus() { active = true }
        // third source: a verified purchase received on this device that has not ended yet
        if !active, let until = grantedUntil, until > Date() { active = true }
        // what the App Store says about the group, for the status line
        var states: [String] = []
        do {
            for st in try await Product.SubscriptionInfo.status(for: Self.groupID) {
                let name: String
                switch st.state {
                case .subscribed: name = "subscribed"
                case .expired: name = "expired"
                case .inBillingRetryPeriod: name = "billing retry"
                case .inGracePeriod: name = "grace period"
                case .revoked: name = "revoked"
                default: name = "other"
                }
                if case .verified(let t) = st.transaction {
                    states.append("\(name) \(t.productID.split(separator: ".").last ?? "") to \(Self.short(t.expirationDate))")
                } else {
                    states.append("\(name) unverified")
                }
            }
        } catch {
            states.append("status error: \(error.localizedDescription)")
        }
        lastCheck = "entitlements: " + (seen.isEmpty ? "none" : seen.joined(separator: ", "))
            + " · status: " + (states.isEmpty ? "none" : states.joined(separator: ", "))
            + " · access " + (active ? "yes" : "no")
        note()
        hasAccess = active
        checked = true
    }

    /// True when the App Store says the subscription group is subscribed or in its billing grace period.
    private func subscribedPerStatus() async -> Bool {
        guard let statuses = try? await Product.SubscriptionInfo.status(for: Self.groupID) else { return false }
        return statuses.contains { status in
            guard case .verified(let t) = status.transaction,
                  Self.ours(t), t.revocationDate == nil else { return false }
            return status.state == .subscribed || status.state == .inGracePeriod
        }
    }

    /// Called when a purchase made on the paywall finishes.
    func handle(_ result: Result<Product.PurchaseResult, Error>) async {
        switch result {
        case .success(.success(let verification)):
            switch verification {
            case .verified(let transaction):
                note("bought \(transaction.productID), ends \(Self.short(transaction.expirationDate))")
                apply(transaction)          // opens the app now, without waiting for StoreKit's lists
                await transaction.finish()
                if !hasAccess {
                    notice = "The App Store confirmed the purchase of \(transaction.productID), but it did not unlock Anatomy+ (it ends \(Self.short(transaction.expirationDate)), revoked: \(transaction.revocationDate != nil)). Please send a screenshot of this message to support@evbohealth.com."
                }
            case .unverified(let transaction, let error):
                note("unverified \(transaction.productID): \(error.localizedDescription)")
                notice = "The App Store could not verify this purchase (\(error.localizedDescription)). Please try Restore Purchases, or contact support@evbohealth.com."
            }
        case .success(.pending):
            note("purchase pending approval")
            notice = "Your purchase is waiting for approval (for example Ask to Buy, or a payment check). Anatomy+ opens by itself as soon as it is approved."
        case .success(.userCancelled):
            note("purchase cancelled" + (AppStore.canMakePayments ? "" : " (purchases not allowed on this device)"))
            notice = AppStore.canMakePayments
                ? "The purchase was cancelled and you have not been charged. If you did not cancel it, check that you are signed in under Settings › your name › Media & Purchases, then try again."
                : "Purchases are turned off on this device. Allow In-App Purchases in Settings › Screen Time › Content & Privacy Restrictions › iTunes & App Store Purchases, then try again."
        case .failure(let error):
            note("purchase failed: \(error.localizedDescription)")
            notice = "The purchase did not go through: \(error.localizedDescription) You have not been charged. Please try again."
        default:
            note("unknown purchase result")
        }
        await refresh()
    }

    /// Restore Purchases from the app's ⚙️ Settings (the paywall has its own Restore button).
    func restore() async {
        do {
            try await AppStore.sync()
            for await result in Transaction.currentEntitlements {
                if case .verified(let t) = result { apply(t) }
            }
            await refresh()
            notice = hasAccess ? "Your subscription has been restored."
                               : "No active Anatomy+ subscription was found for this Apple Account."
        } catch {
            if let e = error as? StoreKitError, case .userCancelled = e { return }
            notice = "Could not reach the App Store to restore purchases: \(error.localizedDescription)"
        }
    }

    /// Manage or cancel the subscription: Apple's own sheet on iPhone/iPad, account page on Mac.
    func manage() async {
        #if os(iOS)
        let scene = UIApplication.shared.connectedScenes
            .first { $0.activationState == .foregroundActive } as? UIWindowScene
        if let scene {
            do { try await AppStore.showManageSubscriptions(in: scene); await refresh(); return } catch {}
        }
        _ = await UIApplication.shared.open(Self.manageURL)
        #else
        NSWorkspace.shared.open(Self.manageURL)
        #endif
    }
}

// MARK: - Screens

struct ContentView: View {
    @ObservedObject private var store = SubscriptionStore.shared
    @Environment(\.scenePhase) private var scenePhase

    var body: some View {
        Group {
            if store.hasAccess {
                SimulatorWebView()
                    // stay clear of the notch, Dynamic Island and home bar (taps there go to iPhone, not the app);
                    // the page colour fills the edges so it still looks full screen
                    .background(Color(red: 0.043, green: 0.067, blue: 0.09).ignoresSafeArea())
            } else if !store.checked {
                ProgressView()
            } else {
                PaywallView()
            }
        }
        // any change to the subscription (bought, renewed, expired, refunded, restored) re-checks access
        .subscriptionStatusTask(for: SubscriptionStore.groupID) { _ in
            await SubscriptionStore.shared.refresh()
        }
        .onChange(of: scenePhase) { _, phase in
            if phase == .active { Task { await SubscriptionStore.shared.refresh() } }
        }
        .alert("Anatomy+", isPresented: Binding(
            get: { store.notice != nil },
            set: { if !$0 { store.notice = nil } })) {
            Button("OK", role: .cancel) {}
        } message: {
            Text(store.notice ?? "")
        }
    }
}

/// Our own paywall (no SubscriptionStoreView): the plans are loaded and bought directly with
/// StoreKit 2, so every step either opens Apple's purchase sheet or shows a message saying why not.
@MainActor
struct PaywallView: View {
    @ObservedObject private var store = SubscriptionStore.shared
    @Environment(\.purchase) private var purchase
    @State private var products: [Product] = []
    @State private var selectedID: String?
    @State private var loading = true
    @State private var loadError: String?
    @State private var buying = false
    @State private var restoring = false
    @State private var trialEligible = false

    private var selected: Product? { products.first { $0.id == selectedID } }

    var body: some View {
        ScrollView {
            VStack(spacing: 14) {
                Image(systemName: "brain.head.profile")
                    .font(.system(size: 52)).foregroundStyle(.pink)
                Text("Anatomy+").font(.largeTitle.bold())
                Text("Interactive 3D simulators of every body system, live cases, treatments and exam review")
                    .multilineTextAlignment(.center)
                    .foregroundStyle(.secondary)

                if loading {
                    ProgressView("Loading plans…").padding()
                } else if products.isEmpty {
                    Text(loadError ?? "The subscription plans could not be loaded.")
                        .font(.callout).multilineTextAlignment(.center)
                        .foregroundStyle(.orange)
                    Button("Try again") { Task { await load() } }
                        .buttonStyle(.bordered)
                } else {
                    Text(trialEligible ? "Start with a 3-day free trial" : "Choose a plan")
                        .font(.headline).padding(.top, 4)
                    ForEach(products, id: \.id) { product in
                        planRow(product)
                    }
                    Button {
                        Task { await buy() }
                    } label: {
                        Group {
                            if buying { ProgressView() }
                            else { Text(buttonTitle).font(.headline) }
                        }
                        .frame(maxWidth: .infinity, minHeight: 30)
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(.pink)
                    .disabled(buying || selected == nil)
                    Text(trialEligible
                         ? "Free for 3 days, then the price shown above. Cancel any time at least 24 hours before the trial ends and you will not be charged."
                         : "Payment is charged to your Apple Account when you confirm.")
                        .font(.footnote).multilineTextAlignment(.center)
                        .foregroundStyle(.secondary)
                }

                Button {
                    Task {
                        restoring = true
                        await store.restore()
                        restoring = false
                    }
                } label: {
                    if restoring { ProgressView() } else { Text("Restore Purchases") }
                }
                .disabled(restoring)

                HStack(spacing: 18) {
                    Link("Terms of Use", destination: SubscriptionStore.termsURL)
                    Link("Privacy Policy", destination: SubscriptionStore.privacyURL)
                }
                .font(.footnote)

                Text("The subscription renews automatically at the same price and length unless cancelled at least 24 hours before the end of the current period. Your account is charged for renewal within 24 hours before the period ends. Manage or cancel any time in your Apple Account settings.")
                    .font(.caption2).multilineTextAlignment(.center)
                    .foregroundStyle(.secondary)
                if !store.statusLine.isEmpty {
                    // what the App Store last reported; tap to check again
                    Text(store.statusLine)
                        .font(.system(size: 9)).multilineTextAlignment(.center)
                        .foregroundStyle(.tertiary)
                        .onTapGesture { Task { await SubscriptionStore.shared.refresh() } }
                }
            }
            .padding(24)
            .frame(maxWidth: 520)
            .frame(maxWidth: .infinity)
        }
        .task { await load() }
    }

    private var buttonTitle: String {
        if trialEligible, selected?.subscription?.introductoryOffer?.paymentMode == Product.SubscriptionOffer.PaymentMode.freeTrial {
            return "Start free trial"
        }
        return "Subscribe"
    }

    private func planRow(_ product: Product) -> some View {
        let isSelected = product.id == selectedID
        return Button {
            selectedID = product.id
        } label: {
            HStack {
                VStack(alignment: .leading, spacing: 3) {
                    Text(product.displayName).font(.headline)
                    Text(priceLine(product)).font(.subheadline)
                    if trialEligible, let intro = product.subscription?.introductoryOffer,
                       intro.paymentMode == .freeTrial {
                        Text("\(periodText(intro.period)) free, then \(priceLine(product))")
                            .font(.caption).foregroundStyle(.secondary)
                    }
                }
                Spacer()
                Image(systemName: isSelected ? "checkmark.circle.fill" : "circle")
                    .font(.title2)
                    .foregroundStyle(isSelected ? Color.pink : Color.secondary)
            }
            .padding(14)
            .contentShape(Rectangle())
            .background(RoundedRectangle(cornerRadius: 12)
                .stroke(isSelected ? Color.pink : Color.secondary.opacity(0.4), lineWidth: isSelected ? 2 : 1))
        }
        .buttonStyle(.plain)
    }

    private func priceLine(_ product: Product) -> String {
        guard let period = product.subscription?.subscriptionPeriod else { return product.displayPrice }
        return "\(product.displayPrice) per \(period.value == 1 ? unitName(period.unit) : periodText(period))"
    }

    private func periodText(_ period: Product.SubscriptionPeriod) -> String {
        let unit = unitName(period.unit)
        return period.value == 1 ? "1 \(unit)" : "\(period.value) \(unit)s"
    }

    private func unitName(_ unit: Product.SubscriptionPeriod.Unit) -> String {
        switch unit {
        case .day: return "day"
        case .week: return "week"
        case .month: return "month"
        case .year: return "year"
        @unknown default: return "period"
        }
    }

    private func load() async {
        loading = true
        let result = await store.loadProducts()
        products = result.products
        loadError = result.error
        if selectedID == nil || !products.contains(where: { $0.id == selectedID }) {
            // yearly selected by default (best value), else the first plan
            selectedID = products.first { $0.id.hasSuffix(".yearly") }?.id ?? products.first?.id
        }
        trialEligible = await Product.SubscriptionInfo.isEligibleForIntroOffer(for: SubscriptionStore.groupID)
        loading = false
        await store.refresh()
    }

    private func buy() async {
        guard let product = selected else { return }
        buying = true
        store.purchaseStarted(product)
        let result: Result<Product.PurchaseResult, Error>
        do {
            result = .success(try await purchase(product))
        } catch {
            result = .failure(error)
        }
        await store.handle(result)
        buying = false
    }
}

#Preview {
    ContentView()
}

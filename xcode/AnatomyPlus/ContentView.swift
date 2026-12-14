//  ContentView.swift
//  Paywall first (Monthly / Yearly auto-renewing subscription, 3-day free trial for new subscribers),
//  then the simulators. StoreKit 2 only; Apple's own SubscriptionStoreView shows the live prices,
//  trial, renewal terms, Subscribe and Restore Purchases.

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

    private var updates: Task<Void, Never>?

    private init() {
        // Purchases that finish outside the paywall: renewals, Ask to Buy approvals, purchases on
        // another device, offer codes, refunds. Each is finished so StoreKit stops re-sending it.
        updates = Task { [weak self] in
            for await result in Transaction.updates {
                if case .verified(let transaction) = result { await transaction.finish() }
                await self?.refresh()
            }
        }
        Task { await refresh() }
    }

    func refresh() async {
        var active = false
        for await result in Transaction.currentEntitlements {
            // unverified = tampered or not signed by the App Store: never grants access
            guard case .verified(let t) = result else { continue }
            if Self.productIDs.contains(t.productID), t.revocationDate == nil, !t.isUpgraded {
                if let end = t.expirationDate, end < Date() {
                    // StoreKit keeps billing-grace-period subscriptions in currentEntitlements past their
                    // expiration date; anything else past its date is no longer active.
                    if await inGracePeriod() { active = true }
                } else {
                    active = true
                }
            }
        }
        hasAccess = active
        checked = true
    }

    private func inGracePeriod() async -> Bool {
        guard let statuses = try? await Product.SubscriptionInfo.status(for: Self.groupID) else { return false }
        return statuses.contains { status in
            guard case .verified = status.transaction else { return false }
            return status.state == .subscribed || status.state == .inGracePeriod
        }
    }

    /// Called when a purchase made on the paywall finishes.
    func handle(_ result: Result<Product.PurchaseResult, Error>) async {
        switch result {
        case .success(.success(let verification)):
            switch verification {
            case .verified(let transaction):
                await transaction.finish()
            case .unverified(_, let error):
                notice = "The App Store could not verify this purchase (\(error.localizedDescription)). Please try Restore Purchases, or contact support@evbohealth.com."
            }
        case .success(.pending):
            notice = "Your purchase is waiting for approval (for example Ask to Buy, or a payment check). Anatomy+ opens by itself as soon as it is approved."
        case .success(.userCancelled):
            break
        case .failure(let error):
            notice = "The purchase did not go through: \(error.localizedDescription) You have not been charged. Please try again."
        default:
            break
        }
        await refresh()
    }

    /// Restore Purchases from the app's ⚙️ Settings (the paywall has its own Restore button).
    func restore() async {
        do {
            try await AppStore.sync()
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

struct PaywallView: View {
    @ObservedObject private var store = SubscriptionStore.shared
    @State private var trialEligible = false

    var body: some View {
        SubscriptionStoreView(groupID: SubscriptionStore.groupID) {
            VStack(spacing: 8) {
                Image(systemName: "brain.head.profile")
                    .font(.system(size: 52)).foregroundStyle(.pink)
                Text("Anatomy+").font(.largeTitle.bold())
                Text("Interactive 3D simulators of every body system, live cases, treatments and exam review")
                    .multilineTextAlignment(.center)
                    .foregroundStyle(.secondary)
                Text(trialEligible ? "Start with a 3-day free trial" : "Choose a plan")
                    .font(.headline).padding(.top, 4)
                Text(trialEligible
                     ? "Free for 3 days, then the price shown below. Cancel any time at least 24 hours before the trial ends and you will not be charged."
                     : "Payment is charged to your Apple Account when you confirm.")
                    .font(.footnote).multilineTextAlignment(.center)
                    .foregroundStyle(.secondary)
                Text("The subscription renews automatically at the same price and length unless cancelled at least 24 hours before the end of the current period. Your account is charged for renewal within 24 hours before the period ends. Manage or cancel any time in your Apple Account settings.")
                    .font(.caption2).multilineTextAlignment(.center)
                    .foregroundStyle(.secondary)
            }
            .padding()
        }
        .subscriptionStoreControlStyle(.prominentPicker)
        .subscriptionStoreButtonLabel(.multiline)
        .storeButton(.visible, for: .restorePurchases)
        .storeButton(.visible, for: .policies)
        .subscriptionStorePolicyDestination(url: SubscriptionStore.termsURL, for: .termsOfService)
        .subscriptionStorePolicyDestination(url: SubscriptionStore.privacyURL, for: .privacyPolicy)
        .onInAppPurchaseCompletion { _, result in
            await SubscriptionStore.shared.handle(result)
        }
        .task {
            trialEligible = await Product.SubscriptionInfo.isEligibleForIntroOffer(for: SubscriptionStore.groupID)
        }
    }
}

#Preview {
    ContentView()
}

//  ContentView.swift
//  Paywall first (3-day free trial, Monthly / Yearly), then the simulators.

import SwiftUI
import StoreKit

struct ContentView: View {
    @State private var subscribed = false
    @State private var checked = false
    let group = "22691653"   // Anatomy+ Access subscription group ID

    var body: some View {
        Group {
            if subscribed {
                SimulatorWebView()
                    // stay clear of the notch, Dynamic Island and home bar (taps there go to iPhone, not the app);
                    // the page colour fills the edges so it still looks full screen
                    .background(Color(red: 0.043, green: 0.067, blue: 0.09).ignoresSafeArea())
            } else if !checked {
                ProgressView()
            } else {
                SubscriptionStoreView(groupID: group) {
                    VStack(spacing: 10) {
                        Image(systemName: "brain.head.profile")
                            .font(.system(size: 56)).foregroundStyle(.pink)
                        Text("Anatomy+").font(.largeTitle.bold())
                        Text("3D body, live cases and exam review")
                            .foregroundStyle(.secondary)
                        Text("Try it free for 3 days")
                            .font(.headline).padding(.top, 4)
                    }
                    .padding()
                }
                .subscriptionStoreControlStyle(.prominentPicker)
                .storeButton(.visible, for: .restorePurchases)
                .subscriptionStorePolicyDestination(
                    url: URL(string: "https://alexanderstruzyna.github.io/ANATOMY/terms.html")!,
                    for: .termsOfService)
                .subscriptionStorePolicyDestination(
                    url: URL(string: "https://alexanderstruzyna.github.io/ANATOMY/privacy.html")!,
                    for: .privacyPolicy)
            }
        }
        .subscriptionStatusTask(for: group) { state in
            let statuses = state.value ?? []
            subscribed = statuses.contains { $0.state == .subscribed || $0.state == .inGracePeriod }
            checked = true
        }
    }
}

#Preview {
    ContentView()
}

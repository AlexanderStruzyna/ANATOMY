//  AnatomyPlusApp.swift
//  App entry point. ContentView shows the paywall, then the bundled simulators.

import SwiftUI

@main
struct AnatomyPlusApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
                #if os(macOS)
                // big enough for the whole paywall and the simulators' side panels
                .frame(minWidth: 900, minHeight: 680)
                #endif
        }
        #if os(macOS)
        .defaultSize(width: 1280, height: 860)
        .windowResizability(.contentMinSize)
        #endif
    }
}

const { withAndroidManifest } = require('@expo/config-plugins');

module.exports = function withRazorpayUPI(config) {
    return withAndroidManifest(config, async (config) => {
        let androidManifest = config.modResults.manifest;

        // Ensure the <queries> array exists
        if (!androidManifest.queries) {
            androidManifest.queries = [];
        }

        // Add the UPI intent to queries
        androidManifest.queries.push({
            intent: [
                {
                    action: [{ $: { "android:name": "android.intent.action.VIEW" } }],
                    data: [{ $: { "android:scheme": "upi" } }]
                }
            ]
        });

        // Add specific packages for popular UPI apps (optional but recommended)
        const upiPackages = [
            'com.google.android.apps.nbu.paisa.user', // Google Pay
            'com.phonepe.app', // PhonePe
            'net.one97.paytm', // Paytm
            'in.org.npci.upiapp' // BHIM
        ];

        upiPackages.forEach(pkg => {
            androidManifest.queries.push({
                package: [{ $: { "android:name": pkg } }]
            });
        });

        return config;
    });
};

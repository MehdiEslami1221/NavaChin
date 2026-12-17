# NavaChin Android signing

[Public signing certificate](NavaChin-public.pem) · [Public key](NavaChin-public-key.pem)

Certificate SHA-256 for the official Android APK, verified against version 5.2.2

```text
2d659a8de7dcb7e99918e3c9fe4858ef91bda0827806a536796104031d60c296
```

Verify the APK with Android SDK Build Tools and compare its signer certificate digest with the value above.

```sh
apksigner verify --print-certs NavaChin.apk
```

For maintainers updating the installed app, keep the application ID `ir.mehdieslami.navachin`, increase the version code and sign the release with the original private PKCS12 keystore (alias `navachin`). Keep the keystore and its password outside the repository. The PEM files here are for verification only.

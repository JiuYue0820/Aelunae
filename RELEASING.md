# Desktop releases and updates

**English** · [简体中文](RELEASING.zh-CN.md)

Windows and Linux check this repository for releases about 12 seconds after launch and every six hours thereafter. Failed checks retry after 1, 5, 30 and 60 minutes, then hourly. Windows asks separately before downloading and installing. Linux opens the AppImage download in the browser. The Mac test build uses manual updates.

## Publish a build

1. Build the platforms being updated from a single snapshot in the full desktop project. The public preview does not include the production packaging environment. Keep the Windows and Linux build IDs, UTC timestamps and generated manifests. Build the DMG on Apple silicon. Verify the mounted app, its nested signatures and the native helper. State the signing and notarization status in the release notes.
2. Create a draft with a new tag. A normal version can use `v0.7.0`. To rebuild the same app version, use a distinct tag such as `desktop-v0.7.0-r2` with a new build ID for each rebuilt Windows or Linux package. The updater skips drafts and GitHub prereleases.
3. Upload the matching files to the same draft. For an unchanged platform, carry over its exact package and companion files from the last release. Check the digests and build ID and label the original revision on the download page. This keeps the Latest manifest available during API rate limits.

| Target | Assets |
| --- | --- |
| Windows | `Aelunae-Setup-<version>.exe`, its `.exe.blockmap` and `latest.yml` |
| Linux | `Aelunae-<version>-linux-x86_64.AppImage` and `latest-linux.yml` |
| macOS | `Aelunae-<version>-macos-arm64.dmg` and its `.dmg.sha256` file |
| Shared | `SHA256SUMS.txt` and optional `update-preview.gif` |

4. Check file names, versions, sizes, SHA-256 and SHA-512 digests. Verify every build ID against its packaged app. Run `npm test` and check the links and build labels in the website and both READMEs.
5. Verify the uploaded files, publish and mark the release as Latest. Test discovery from the previous build and confirm that the new build sees no further update. Exercise both public manifests and the fallback for GitHub API rate limits.

The client orders candidates by upload time and checks build identity to avoid duplicate prompts. Preserve previous tags and assets. Re-uploading old binaries can disrupt discovery. Windows checks the installer again before starting it.

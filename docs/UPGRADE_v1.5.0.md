# Upgrade your existing Linux server to Leafnote v1.5.0

This updates your existing v1.4.1 installation at `https://192.168.1.100:8443/`. Run commands inside the same `leafnote` checkout you already use. Keep the same address, port, Compose project, `.env`, server notes folder, and Caddy volumes so clients retain their notes, trust, and pairing.

The new bundle includes the `default_sni` fix you added locally. Do not rerun `configure-sync.sh`, copy `.env.example` over your existing `.env`, or use `docker compose down -v` during this upgrade.

## 1. Copy and verify the release

Copy these files to the parent folder of the existing `leafnote` directory:

- `leafnote-v1.5.0-source.git.bundle`
- `leafnote-v1.5.0-source.git.bundle.sha256`

In that parent folder:

```sh
sha256sum -c leafnote-v1.5.0-source.git.bundle.sha256
cd leafnote
git bundle verify ../leafnote-v1.5.0-source.git.bundle
git status --short
```

Expected: checksum OK and a complete bundle. Your local Caddyfile fix may appear as a modified file. Other source changes should be reviewed before switching branches; do not discard them.

## 2. Save client work and back up the server

On each client, finish editing, reconnect, and wait for sync. Export a client backup through the library's Library actions menu. Close other app windows while upgrading; a device with unsynchronized offline edits should be reconnected and backed up first.

On Linux, stop the services to take a consistent server-folder backup:

```sh
sudo docker compose stop
backup_dir="$HOME/leafnote-backup-$(date +%Y%m%d-%H%M%S)"
mkdir -m 700 "$backup_dir"
cp .env "$backup_dir/env"
cp deploy/Caddyfile "$backup_dir/Caddyfile"
sync_dir=$(sed -n 's/^LEAFNOTE_SYNC_DIR=//p' .env | tail -n 1)
printf 'Server notes folder to back up: %s\n' "$sync_dir"
```

Check that this is the existing notes folder you configured. If it is empty or wrong, stop and inspect `.env`. Otherwise back up its complete contents, including hidden Git history and PDF blobs:

```sh
sudo tar -C "$sync_dir" -czf "$backup_dir/server-notes.tar.gz" .
sudo tar -tzf "$backup_dir/server-notes.tar.gz" | head
```

The backup contains the private pairing code as well as notes. Keep the directory private. Stopping services preserves the existing Caddy/CA volumes; leave those volumes intact. Retain your current v1.4.1 images for rollback.

## 3. Preserve the manual TLS fix and select v1.5.0

If `git status --short` showed only your modified `deploy/Caddyfile`, stash that one file:

```sh
git stash push -m 'Local TLS fix before v1.5.0 upgrade' -- deploy/Caddyfile
```

Skip the stash command if the working tree was clean. If there are other source changes, preserve/review them before proceeding. The backup from step 2 also retains your Caddyfile.

```sh
git fetch ../leafnote-v1.5.0-source.git.bundle refs/tags/v1.5.0:refs/tags/v1.5.0
git switch -c deploy-v1.5.0 v1.5.0
git log -1 --oneline
```

The new source already contains `default_sni {$LEAFNOTE_HOST:localhost}`. Do not pop the old TLS-only stash onto it. Your original bundle-based `origin` can remain unchanged; the command above fetched the release explicitly from the new bundle.

## 4. Verify settings, build, and start

```sh
grep -E '^LEAFNOTE_(HOST|BIND_IP|HTTPS_PORT)=' .env
sudo docker compose config --quiet
sudo docker compose build --pull
sudo docker compose up -d --no-build --wait
sudo docker compose ps
```

For your current server the settings should still be:

```dotenv
LEAFNOTE_HOST=192.168.1.100
LEAFNOTE_BIND_IP=192.168.1.100
LEAFNOTE_HTTPS_PORT=8443
```

Both images should now be `1.5.0` and healthy. Test HTTPS with full verification using the exported public root certificate:

```sh
curl --cacert certs/leafnote-root.crt https://192.168.1.100:8443/ -o /dev/null
```

If that public certificate file is missing, export it with `sudo sh scripts/export-ca.sh` first. Keeping the Caddy volume preserves the CA; clients should not need to trust a different certificate. Inspect failures with `sudo docker compose logs --tail=100 leafnote sync`.

## 5. Update the browser and iPad offline shell

1. Keep the server running and the client on the same LAN. Open the existing address; do not change scheme, host, port, or browser profile.
2. The old v1.4.1 view may initially appear from its offline cache. Use **More (•••) → Update app** when offered. In the new layout this action is under **Library → Settings → Update app**.
3. If no update is offered yet, reload online and allow the new shell to download. Close other Leafnote tabs/app windows; then reopen the app and check again. Do not clear site data.
4. Confirm the floating palette is below the header, **Pages** is in the header, and **Settings** is in the Library. Existing notes should still be present.
5. On the iPad, update the Home Screen app and Safari tab separately if both are used. Check that your intended app instance is paired and has finished synchronization.

## 6. Focused acceptance checks

- Open an existing multipage note. Use **Pages** to select pages and change paper style.
- Use a thumbnail's **+** to insert after that specific page, **up/down arrows** to reorder it, and **trash** to delete a disposable page. Cancel deletion once; confirm that the only page in a one-page note cannot be deleted.
- Confirm there are no repeated Add page after buttons in the document.
- Open Pencil/Pen and Type options; verify color, thickness/grade, size, and spacing as applicable. Pressure and finger/stylus mode are in the writing popup.
- Open **Library → Settings → Language models** without searching first. Existing installed models should remain available in that browser profile.
- Open a PDF and a brainstorm board. Check annotation alignment and card movement/connectors.
- On iPad, test portrait and landscape, tool popup placement, Pages opening/closing, and finger/stylus input. Record iPadOS/browser versions and the input device; navigation changes alone do not establish lower ink latency.
- Wait for **Offline notebook ready**, disconnect a client, edit, close/reopen offline, reconnect, and verify a new server autosave revision.

See `TEST_PLAN.md` and `DEVICE_TESTING.md` for the full checklist. Do not test destructive actions with your only copy of important content.

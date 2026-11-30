1. Install a bit of tooling for the switch
```nix
environment.systemPackages = with pkgs; [
  # ...
  atproto-goat
  pdsadmin
];
```

2. Create a bunch of secrets we'll need:
  ```bash
  openssl rand --hex 16 # your admin password
  openssl rand --hex 16 # your JWT secret
  openssl ecparam --name secp256k1 --genkey --noout --outform DER | tail --bytes=+8 | head --bytes=32 | xxd --plain --cols 32 # your PLC rotation key
  ```
3. Put these into an env file, agenix or sops.
4. Setup pds service
5. Get Invite code for new PDS
   ```bash
   curl -s -X POST https://<PDS URL>/xrpc/com.atproto.server.createInviteCode \
        -u "admin:<ADMIN PASSWORD>" \
        -H "Content-Type: application/json" \
        -d '{"useCount": 1}'
   ```
   output: `{"code":"pds-xxxxx-xxxxx-xxxxx-xxxxx"}`
6. Login into old account, get PLC token
   ```bash
   goat login -u <handle> -p <password>
   goat account plc request-token
   ```
7. goat-migrate
8. Login into new pds, get unsigned plc: goat account plc recommended > plc_unsigned.json
9. Login into old account, get it signed: goat account plc sign --token "KH335-XBHU4" ./plc_unsigned.json > plc_signed.json
10.  Login into new pds, submit plc: goat account plc submit ./plc_signed.json
11. goat account activate
12. Login to old account, goat account deactivate
13. goat resolve <handle> to see if PDS is updated.
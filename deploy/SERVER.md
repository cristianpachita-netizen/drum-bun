# Drum bun online pe drum-bun.eu: ghid pas cu pas

Durează în jur de o oră. Comenzile de pe calculator se scriu în **PowerShell**, iar cele de pe server în fereastra deschisă cu `ssh`.

Ce face fiecare fișier din `deploy/`:

| Fișier | Rol |
|---|---|
| `setup.sh` | instalează totul pe un server nou (o singură dată) |
| `drum-bun.service` | pornește aplicația automat și o repornește dacă se oprește |
| `Caddyfile` | HTTPS automat pentru drum-bun.eu și redirecționare de la www |
| `backup.sh` | copie zilnică a bazei de date și săptămânală a pozelor |
| `update.sh` | aduce ultima versiune de pe GitHub (comanda `drum-bun-update`) |

## 1. Cheia SSH (pe calculator, o singură dată)

```powershell
ssh-keygen -t ed25519 -C "drum-bun"
```

Apasă Enter la toate întrebările. Cheia publică e în `C:\Users\<tu>\.ssh\id_ed25519.pub`. O vei lipi la pasul 2.

## 2. Serverul (Hetzner Cloud)

1. Cont pe hetzner.com → Cloud → proiect nou → **Add Server**.
2. Alegeri:
   - **Location:** Falkenstein, Nuremberg (Germania) sau Helsinki (Finlanda), toate în UE;
   - **Image:** Ubuntu 24.04 sau 26.04;
   - **Type:** CX22 (2 vCPU, 4 GB RAM), în jur de 5 €/lună;
   - **SSH key:** lipește conținutul lui `id_ed25519.pub`;
   - **Backups:** bifează. Costă +20% și păstrează copii ale întregului server, în afara lui.
3. Notează adresa IPv4 a serverului (de ex. `203.0.113.10`) și adresa IPv6.

## 3. Domeniul spre server (DNS)

La firma de la care ai rezervat drum-bun.eu, în zona DNS, adaugă:

| Tip | Nume | Valoare |
|---|---|---|
| A | `@` (drum-bun.eu) | IPv4 al serverului |
| A | `www` | IPv4 al serverului |
| AAAA | `@` | IPv6 al serverului |
| AAAA | `www` | IPv6 al serverului |

Poate dura de la câteva minute la câteva ore. Verifici pe calculator cu `nslookup drum-bun.eu`: trebuie să apară IP-ul serverului.

## 4. Instalarea

Pe calculator, trimite scriptul pe server și intră pe server:

```powershell
cd C:\Users\testw\Documents\drum-bun
scp deploy\setup.sh root@IP_SERVER:/root/
ssh root@IP_SERVER
```

Pe server:

```bash
bash /root/setup.sh
```

Până unești pull request-ul în `main`, folosește ramura de lucru: `BRANCH=preturi-reale bash /root/setup.sh`.

Repo-ul e public, așa că serverul descarcă singur codul. Doar dacă faci repo-ul privat, rulezi cu `REPO=git@github.com:cristianpachita-netizen/drum-bun.git`. Atunci scriptul afișează o cheie care începe cu `ssh-ed25519` și se oprește. Pe GitHub:

1. Deschide repo-ul drum-bun → **Settings** → **Deploy keys** → **Add deploy key**.
2. Titlu: `server drum-bun.eu`. Lipește cheia și **nu** bifa „Allow write access”.
3. Revino în fereastra serverului și apasă Enter.

## 5. Cheile aplicației

Pe server:

```bash
nano /etc/drum-bun/drum-bun.env
```

Completează cel puțin `ANTHROPIC_API_KEY`, `ADMIN_EMAILS` și `CONTACT_EMAIL`. Toate setările sunt explicate în fișier. Salvezi cu Ctrl+O, Enter, apoi ieși cu Ctrl+X. Pornești aplicația:

```bash
systemctl restart drum-bun
journalctl -u drum-bun -f
```

În jurnal trebuie să apară `✓ Drum bun ... rulează`. Ieși din jurnal cu Ctrl+C. Deschide https://drum-bun.eu: certificatul HTTPS se emite singur la prima vizită (durează câteva secunde).

## 6. Conturile și pozele existente (opțional)

Dacă vrei pe server conturile și pozele de pe calculator:

1. Oprește serverul local.
2. Trimite folderul de date pe server, din PowerShell:

   ```powershell
   cd C:\Users\testw\Documents\drum-bun
   scp data\drumbun.db data\drumbun.db-wal data\drumbun.db-shm root@IP_SERVER:/var/lib/drum-bun/
   scp -r data\photos root@IP_SERVER:/var/lib/drum-bun/
   ```

3. Pe server:

   ```bash
   chown -R drumbun:drumbun /var/lib/drum-bun
   systemctl restart drum-bun
   ```

## 7. Întreținere

| Ce | Comandă pe server |
|---|---|
| Versiunea nouă de pe GitHub | `drum-bun-update` |
| Jurnalul aplicației | `journalctl -u drum-bun -f` |
| Repornire | `systemctl restart drum-bun` |
| Copie de siguranță acum | `drum-bun-backup` |
| Copiile existente | `ls -lh /var/backups/drum-bun` |

Ca să revii la o copie a bazei de date (exemplu pentru 15 decembrie):

```bash
systemctl stop drum-bun
gunzip -c /var/backups/drum-bun/drumbun-2026-12-15.db.gz > /var/lib/drum-bun/drumbun.db
rm -f /var/lib/drum-bun/drumbun.db-wal /var/lib/drum-bun/drumbun.db-shm
chown drumbun:drumbun /var/lib/drum-bun/drumbun.db
systemctl start drum-bun
```

## 8. Înainte să anunți site-ul public

- [ ] `ACCOUNTS_REQUIRED=1`: planuri doar cu cont.
- [ ] Limită lunară de cheltuieli în console.anthropic.com (un plan costă în jur de 0,11 $).
- [ ] `LITEAPI_KEY` de producție (`prod_...`), nu cea de test.
- [ ] Email prin Brevo:
  - `BREVO_API_KEY` și `MAIL_FROM=noreply@drum-bun.eu`;
  - adaugă în DNS înregistrările SPF/DKIM pe care ți le dă Brevo, altfel emailurile ajung în spam.
- [ ] `CONTACT_EMAIL` cu o adresă reală de pe domeniu, cerută de Wikimedia și OpenStreetMap.
- [ ] Politica de confidențialitate și termenii de utilizare pe site (GDPR: conturi, emailuri, poze).

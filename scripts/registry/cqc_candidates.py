"""Build data/registry/cqc-remote.json: CQC-registered locations in England that give
remote (online) clinical advice, the pool online GLP-1 and TRT clinics come from.

Source: CQC "Care directory with filters" (HSCA Active Locations), Open Government Licence v3.
https://www.cqc.org.uk/about-us/transparency/using-cqc-data

Usage: python3 scripts/registry/cqc_candidates.py path/to/HSCA_Active_Locations.ods
Needs LibreOffice (soffice) to convert the .ods and openpyxl to read it.
"""
import json, subprocess, sys, tempfile, pathlib, re, datetime
import openpyxl

src = pathlib.Path(sys.argv[1])
tmp = pathlib.Path(tempfile.mkdtemp())
subprocess.run(["soffice", "--headless", "--convert-to", "xlsx", "--outdir", str(tmp), str(src)], check=True, capture_output=True)
ws = openpyxl.load_workbook(next(tmp.glob("*.xlsx")), read_only=True)["HSCA_Active_Locations"]
rows = ws.iter_rows(values_only=True)
hdr = list(next(rows))
ix = {h: i for i, h in enumerate(hdr)}
# Online doctor services are registered inconsistently: some carry the remote-advice flag,
# others only appear as independent consulting doctors or mobile doctors. Keep all of them
# as the discovery pool; each still has to be screened for GLP-1 or TRT.
KEEP = {"Remote clinical advice", "Independent consulting doctors", "Urgent care services & mobile doctors", "Slimming Clinics"}

def domain(u):
    if not u: return None
    u = re.sub(r"^https?://", "", str(u).strip().lower())
    return u.split("/")[0].removeprefix("www.") or None

out = {}
for r in rows:
    g = lambda k: r[ix[k]]
    remote = g("Service type - Remote clinical advice service") == "Y"
    cat = g("Location Primary Inspection Category")
    independent = g("Location Type/Sector") == "Independent Healthcare Org"
    if not (cat in KEEP and (remote or independent)):
        continue
    if g("Dormant (Y/N)") == "Y":
        continue
    pid = g("Provider ID")
    p = out.setdefault(pid, {
        "providerId": pid, "provider": g("Provider Name"), "companyNumber": g("Provider Companies House Number"),
        "website": domain(g("Provider Web Address")) or domain(g("Location Web Address")),
        "remote": False, "slimming": False, "locations": [],
    })
    p["remote"] |= remote
    p["slimming"] |= g("Regulated activity - Services in slimming clinics") == "Y" or cat == "Slimming Clinics"
    p["locations"].append({"id": g("Location ID"), "name": g("Location Name"), "category": cat, "rating": g("Location Latest Overall Rating"), "website": domain(g("Location Web Address")), "postcode": g("Location Postal Code")})

data = {"source": "CQC care directory with filters (HSCA Active Locations), Open Government Licence v3", "sourceFile": src.name,
        "generated": datetime.date.today().isoformat(), "providers": sorted(out.values(), key=lambda p: p["provider"].lower())}
pathlib.Path("data/registry/cqc-remote.json").write_text(json.dumps(data, indent=1, default=str))
rem = sum(p["remote"] for p in out.values())
print(f"{len(out)} providers in the pool, {rem} flagged for remote clinical advice")

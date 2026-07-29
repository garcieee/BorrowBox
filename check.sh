#!/bin/sh
# Smoke test: does the BorrowBox build actually work end to end?
# Needs the Django server running:  cd BorrowBoxAPI && .venv/bin/python manage.py runserver
set -e
API=http://127.0.0.1:8000/api
fail() { echo "FAIL: $1"; exit 1; }

echo "== GET endpoints =="
for ep in roles status colleges departments courses students employees; do
  code=$(curl -s -o /dev/null -w '%{http_code}' "$API/$ep/")
  [ "$code" = 200 ] || fail "$ep returned $code"
  printf "  %-12s 200\n" "$ep"
done

echo "== student create / update / delete (multipart, same as the Add modal) =="
before=$(curl -s "$API/students/" | python3 -c 'import json,sys;print(len(json.load(sys.stdin)))')

id=$(curl -s -X POST "$API/students/" \
  -F student_number=CHECK-0001 -F last_name=Check -F first_name=Smoke \
  -F gender=Other -F course=1 -F region_code=130000000 \
  -F city_municipality_code=137404000 -F barangay_code=137404021 \
  | python3 -c 'import json,sys;d=json.load(sys.stdin);print(d["id"]) if "id" in d else sys.exit("create failed: "+json.dumps(d))')
echo "  created id=$id"

# role/status must be auto-assigned by perform_create, never sent by the client
curl -s "$API/students/$id/" | python3 -c '
import json,sys; d=json.load(sys.stdin)
assert d["role_name"]=="Student", "role not auto-assigned: "+str(d["role_name"])
assert d["status_name"]=="Active", "status not auto-assigned: "+str(d["status_name"])
print("  role/status auto-assigned OK")'

curl -s -X PATCH "$API/students/$id/" -F phone=09171234567 | python3 -c '
import json,sys; d=json.load(sys.stdin)
assert d["phone"]=="09171234567", "patch failed: "+str(d.get("phone"))
print("  patch OK")'

code=$(curl -s -o /dev/null -w '%{http_code}' -X DELETE "$API/students/$id/delete/")
[ "$code" = 204 ] || fail "delete returned $code"
echo "  delete OK (204)"

after=$(curl -s "$API/students/" | python3 -c 'import json,sys;print(len(json.load(sys.stdin)))')
[ "$before" = "$after" ] || fail "count drifted: $before -> $after"
echo "  count restored ($after)"

echo "== PSGC source the address dropdowns depend on =="
code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 https://psgc.gitlab.io/api/regions/ || echo 000)
if [ "$code" = 200 ]; then echo "  psgc.gitlab.io reachable"
else echo "  WARN: psgc.gitlab.io unreachable ($code) - address dropdowns will show 'Failed to load'"; fi

echo
echo "ALL CHECKS PASSED"

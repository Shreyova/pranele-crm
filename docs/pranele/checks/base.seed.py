"""Invented people and records for the screen checks. Run by site.sh on a temporary test site only."""

import json
import os
import sys

import frappe
from frappe.utils import add_days, now_datetime

if not sys.argv[1].startswith("tmp-"):
	sys.exit("Only for a temporary test site")
frappe.init(sys.argv[1], sites_path=".")
frappe.connect()
frappe.set_user("Administrator")
PASSWORD = os.environ["CHECK_PASSWORD"]

# Past the first-time setup, so that the app opens.
frappe.db.set_single_value("System Settings", "setup_complete", 1)
frappe.db.set_value("Installed Application", {"app_name": ("in", ["frappe", "crm"])}, "is_setup_complete", 1)
frappe.db.set_single_value("FCRM Settings", "setup_completed", 1)

people = {
	"asha": ("Asha Pillai", ["Sales Manager", "Sales User"]),
	"kiran": ("Kiran Das", ["Sales User"]),
}
for key, (name, roles) in people.items():
	first, last = name.split()
	user = frappe.get_doc(
		{
			"doctype": "User",
			"email": f"{key}@check.example",
			"first_name": first,
			"last_name": last,
			"send_welcome_email": 0,
			"new_password": PASSWORD,
		}
	).insert()
	user.add_roles(*roles)


def lead(first, last, status, owner):
	return frappe.get_doc(
		{
			"doctype": "CRM Lead",
			"first_name": first,
			"last_name": last,
			"status": status,
			"lead_owner": f"{owner}@check.example",
		}
	).insert()


leads = [
	lead("Coorg weekend", "Four adults", "New", "asha"),
	lead("Gupta family", "Goa", "Contacted", "kiran"),
	lead("A very long family name that does not fit in one line", "Kashmir and Ladakh in one trip", "New", "asha"),
]
for title, days in (("Call the Bhatia family", -1), ("Send the Kerala plan", 3)):
	frappe.get_doc(
		{
			"doctype": "CRM Task",
			"title": title,
			"status": "Todo",
			"due_date": add_days(now_datetime(), days),
			"assigned_to": "asha@check.example",
		}
	).insert()
frappe.db.commit()
frappe.clear_cache()
print("IDS " + json.dumps({"lead": leads[0].name}))

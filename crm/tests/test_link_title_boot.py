# Copyright (c) 2026, Frappe Technologies Pvt. Ltd. and contributors
# For license information, please see license.txt

import frappe
from frappe.tests.utils import FrappeTestCase

from crm.www.crm import get_boot


class TestLinkTitleBoot(FrappeTestCase):
	def test_boot_lists_doctypes_that_show_titles_in_links(self):
		"""The CRM shows a link to these doctypes by the record's title, as the desk does."""
		frappe.db.set_value("DocType", "Contact", "show_title_field_in_link", 1)
		try:
			doctypes = get_boot()["link_title_doctypes"]
			self.assertIsInstance(doctypes, list)
			self.assertIn("Contact", doctypes)
			self.assertNotIn("ToDo", doctypes)
		finally:
			frappe.db.rollback()

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import cint, validate_email_address


class FatooraSettings(Document):
	def validate(self):
		for f in ("alert_recipients", "digest_recipients"):
			for e in [x.strip() for x in (self.get(f) or "").replace(";", ",").split(",") if x.strip()]:
				if not validate_email_address(e):
					frappe.throw(_("{0} is not a valid email address").format(e))
		if cint(self.alert_after_hours) < 1:
			self.alert_after_hours = 1
		if cint(self.alert_after_hours) > 23:
			frappe.msgprint(_("Simplified invoices must reach ZATCA within 24 hours; alert earlier than that."), indicator="orange")
		if cint(self.api_log_retention_days) < 7:
			self.api_log_retention_days = 7

	def on_update(self):
		before = self.get_doc_before_save()
		if before and cint(before.enabled) and not cint(self.enabled):
			frappe.msgprint(
				_("Sending to ZATCA is paused. Invoices are still signed and wait as Pending; they are sent when you switch it back on."),
				indicator="orange",
			)

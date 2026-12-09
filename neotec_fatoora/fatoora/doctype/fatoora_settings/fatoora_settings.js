frappe.ui.form.on("Fatoora Settings", {
	refresh(frm) {
		const c = { Healthy: "green", Attention: "orange", Critical: "red" }[frm.doc.health_status] || "gray";
		frm.page.set_indicator(__(frm.doc.health_status || "Not Checked"), c);
		if (frm.doc.other_zatca_apps)
			frm.dashboard.set_headline_alert(
				__("Another ZATCA app is installed on this site: {0}. Make sure only one app sends each company's invoices to ZATCA.", [frm.doc.other_zatca_apps]),
				"orange"
			);
		frm.add_custom_button(__("ZATCA Monitor"), () => frappe.set_route("zatca-monitor"));
		frm.add_custom_button(__("Run Health Check"), () =>
			frappe.call({ method: "neotec_fatoora.fatoora.monitor.health_check", freeze: true, args: { notify: 0 } }).then(() => frm.reload_doc())
		);
		frm.add_custom_button(__("API Log"), () => frappe.set_route("List", "Fatoora API Log"));
	},
});

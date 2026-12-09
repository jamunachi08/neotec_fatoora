frappe.ui.form.on("Fatoora Invoice", {
	refresh(frm) {
		const ok = ["Cleared", "Cleared with Warnings", "Reported", "Reported with Warnings", "Phase 1"];
		const color = ok.includes(frm.doc.status) ? "green" : frm.doc.status === "Rejected" ? "red" : "orange";
		frm.page.set_indicator(__(frm.doc.status), color);
		if (!ok.includes(frm.doc.status)) {
			frm.add_custom_button(__("Send to ZATCA again"), () =>
				frappe.call({ method: "neotec_fatoora.fatoora.events.retry", args: { fatoora_invoice: frm.doc.name }, freeze: true })
					.then((r) => { frappe.show_alert(r.message); frm.reload_doc(); })
			);
		}
		if (frm.doc.report_deadline && !ok.includes(frm.doc.status)) {
			const h = Math.round(moment(frm.doc.report_deadline).diff(moment(), "minutes") / 6) / 10;
			frm.dashboard.set_headline_alert(
				h < 0 ? __("Past the 24-hour reporting deadline by {0} hours", [Math.abs(h)]) : __("{0} hours left to report this invoice to ZATCA", [h]),
				h < 0 ? "red" : h < 6 ? "orange" : "blue"
			);
		}
		frm.add_custom_button(__("API Calls"), () => frappe.set_route("List", "Fatoora API Log", { fatoora_invoice: frm.doc.name }));
		if (frm.doc.signed_xml) {
			frm.add_custom_button(__("Download XML"), () => {
				const blob = new Blob([frm.doc.cleared_xml || frm.doc.signed_xml], { type: "application/xml" });
				const a = document.createElement("a");
				a.href = URL.createObjectURL(blob);
				a.download = `${frm.doc.reference_name}.xml`;
				a.click();
			});
		}
	},
});

/** @odoo-module **/

import publicWidget from "@web/legacy/js/public/public_widget";
import { mount } from "@odoo/owl";
import { KebunWaterQualityDashboard } from "./dashboard";

publicWidget.registry.KebunIotDashboard = publicWidget.Widget.extend({
    selector: ".wq-dashboard-container",

    async start() {
        await this._super(...arguments);
        try {
            await mount(KebunWaterQualityDashboard, this.el, { env: this.env });
        } catch (error) {
            console.error("Failed to mount Kebun IoT dashboard", error);
            this.el.innerHTML = `<div class="alert alert-danger">Failed to load dashboard: ${error.message}</div>`;
        }
    },
});

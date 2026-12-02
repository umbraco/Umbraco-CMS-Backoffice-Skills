import { UmbControllerBase as n } from "@umbraco-cms/backoffice/class-api";
import { UmbContextToken as m } from "@umbraco-cms/backoffice/context-api";
import { UmbStringState as i, UmbBooleanState as c } from "@umbraco-cms/backoffice/observable-api";
import { c as r } from "./client.gen-CNBehwXG.js";
class s {
  static getTimeDate(e) {
    return (e?.client ?? r).get({
      security: [{ scheme: "bearer", type: "http" }],
      url: "/umbraco/timedashboard/api/v1/time/date",
      ...e
    });
  }
  static getTimeTime(e) {
    return (e?.client ?? r).get({
      security: [{ scheme: "bearer", type: "http" }],
      url: "/umbraco/timedashboard/api/v1/time/time",
      ...e
    });
  }
  static getTree(e) {
    return (e?.client ?? r).get({
      security: [{ scheme: "bearer", type: "http" }],
      url: "/umbraco/timedashboard/api/v1/tree",
      ...e
    });
  }
  static getTreeRoot(e) {
    return (e?.client ?? r).get({
      security: [{ scheme: "bearer", type: "http" }],
      url: "/umbraco/timedashboard/api/v1/tree/root",
      ...e
    });
  }
}
class l {
  async getTime() {
    const { data: e, error: t } = await s.getTimeTime();
    return t ? { error: new Error(String(t)) } : { data: e };
  }
  async getDate() {
    const { data: e, error: t } = await s.getTimeDate();
    return t ? { error: new Error(String(t)) } : { data: e };
  }
}
class h extends n {
  #t;
  constructor(e) {
    super(e), this.#t = new l();
  }
  async getTime() {
    return this.#t.getTime();
  }
  async getDate() {
    return this.#t.getDate();
  }
}
class u extends n {
  constructor(e) {
    super(e), this.#a = new i("unknown"), this.time = this.#a.asObservable(), this.#i = new i("unknown"), this.date = this.#i.asObservable(), this.#e = null, this.#r = new c(!1), this.polling = this.#r.asObservable(), this.provideContext(g, this), this.#t = new h(this);
  }
  #t;
  #a;
  #i;
  #e;
  #r;
  async getTime() {
    const { data: e } = await this.#t.getTime();
    e && this.#a.setValue(e);
  }
  async getDate() {
    const { data: e } = await this.#t.getDate();
    e && this.#i.setValue(e);
  }
  async getDateAndTime() {
    await Promise.all([this.getTime(), this.getDate()]);
  }
  togglePolling() {
    const e = !this.#r.getValue();
    if (this.#r.setValue(e), e) {
      this.#e = setInterval(() => {
        this.getDateAndTime();
      }, 750);
      return;
    }
    this.#e !== null && (clearInterval(this.#e), this.#e = null);
  }
  destroy() {
    this.#e !== null && (clearInterval(this.#e), this.#e = null), this.#a.destroy(), this.#i.destroy(), this.#r.destroy(), super.destroy();
  }
}
const g = new m("TimeDashboard.Context.TimeManagement"), y = u;
export {
  g as TIME_MANAGEMENT_CONTEXT_TOKEN,
  u as TimeManagementContext,
  y as api,
  u as default
};
//# sourceMappingURL=time.context-B2VQAL22.js.map

// A fixed set of simulated readings for the public portfolio.
(() => {
  const frames = [[1.86, 6.12, 19.96], [1.47, 5.49, 19.91], [1.4, 5.43, 19.91], [2.01, 5.82, 20.32], [1.46, 5.78, 19.76], [1.52, 5.51, 19.92], [1.61, 5.41, 20.21], [1.9, 6.14, 19.97], [1.37, 5.4, 19.88], [1.51, 5.52, 19.96], [1.96, 5.78, 20.32], [1.45, 5.83, 19.7], [1.53, 5.42, 20.0], [1.62, 5.51, 20.16], [2.43, 6.11, 20.0], [2.29, 5.34, 19.83], [3.13, 5.59, 20.02], [3.91, 5.74, 20.28], [4.0, 5.87, 19.67], [4.46, 5.32, 20.06], [5.16, 5.63, 20.12], [6.11, 6.05, 20.03], [5.82, 5.33, 19.78], [6.47, 5.62, 20.11], [6.82, 5.73, 20.22], [7.31, 5.88, 19.68], [5.69, 5.24, 20.1], [6.84, 5.76, 20.09], [7.31, 6.53, 20.04], [6.46, 6.51, 19.74], [6.07, 7.36, 20.19], [7.02, 8.07, 20.13], [7.47, 8.76, 19.71], [5.42, 8.66, 20.11], [7.07, 9.94, 20.08], [7.15, 10.37, 20.03], [6.52, 10.58, 19.72], [5.95, 11.64, 20.27], [7.28, 12.19, 20.04], [7.22, 12.13, 19.76], [5.47, 12.87, 20.1], [7.2, 12.83, 20.1], [7.04, 12.34, 18.93], [6.55, 12.2, 17.58], [5.86, 13.32, 17.12], [7.54, 12.56, 15.67], [6.91, 11.83, 14.47], [5.61, 13.22, 13.58], [7.24, 12.74, 12.86], [6.99, 12.3, 11.33], [6.51, 12.21, 9.8], [5.84, 13.44, 9.45], [7.76, 12.33, 8.18], [6.58, 12.0, 7.39], [5.81, 13.2, 6.61], [7.21, 12.72, 7.84], [7.02, 12.25, 5.46], [6.4, 12.27, 4.8], [5.9, 13.51, 5.8], [7.91, 12.12, 4.43], [0.15, 0.0, 0.0]];
  const fr = document.documentElement.lang.startsWith("fr");
  const t = (english, french) => fr ? french : english;
  const byId = id => document.getElementById(id);
  const clock = second => second === 60 ? "14:32:00" : "14:31:" + String(second).padStart(2, "0");
  const format = value => value.toFixed(2).replace(".", fr ? "," : ".");
  const actions = byId("actions");
  byId("prompt").textContent = t(
    "Move through the last 60 seconds. Vibration must stay above 4 mm/s for two seconds to confirm a warning.",
    "Parcourez les 60 dernières secondes. Pour confirmer une alerte, la vibration doit dépasser 4 mm/s pendant deux secondes."
  );
  const points = frames.map(([v], i) => [i*5, 90 - v*10].join(",")).join(" ");
  actions.innerHTML = `
    <svg viewBox="0 0 300 100" width="100%" aria-hidden="true">
      <path d="M0 50H300" stroke="#ab5732" stroke-dasharray="3 3"/>
      <polyline points="${points}" fill="none" stroke="#167366" stroke-width="2.3"/>
      <path id="cursor" d="M0 2V98" stroke="#132939" stroke-width="1.5"/>
      <circle id="dot" r="4.5" fill="#ec6233" stroke="white"/>
    </svg>
    <label for="position">${t("Vibration · time in UTC", "Vibration · heure UTC")}</label>
    <input style="width:100%;height:36px;accent-color:#167366" id="position" type="range" min="0" max="60" value="21">
  `;
  const timeline = byId("position");
  const messages = [
    [60, "The conveyor stops. The first warning was confirmed 39 seconds earlier.", "Le convoyeur s’arrête. La première alerte a été confirmée 39 secondes plus tôt."],
    [46, "The belt is slowing down. Vibration and current both changed earlier.", "Le convoyeur ralentit. La vibration et le courant ont déjà changé."],
    [34, "Current has risen above 9 A. Vibration crossed its limit first.", "Le courant dépasse 9 A. La vibration a franchi son seuil en premier."],
    [21, "Warning confirmed at 14:31:21, 39 seconds before the stop.", "Alerte confirmée à 14 h 31 min 21 s, soit 39 secondes avant l’arrêt."],
    [19, "Vibration has crossed 4 mm/s. Confirmation requires two continuous seconds.", "La vibration dépasse 4 mm/s. Il faut deux secondes consécutives pour confirmer l’alerte."],
    [0, "Vibration is still within the limit. Move forward to see when it changes.", "La vibration respecte encore le seuil. Avancez pour voir quand elle le franchit."]
  ];
  function render() {
    const sec = Number(timeline.value);
    const [vibration, current, speed] = frames[sec];
    const [, en, qc] = messages.find(([start]) => sec >= start);
    byId("cursor").setAttribute("transform", "translate(" + sec*5 + " 0)");
    byId("dot").setAttribute("cx", sec*5);
    byId("dot").setAttribute("cy", 90 - vibration*10);
    timeline.setAttribute("aria-valuetext", clock(sec) + " UTC");
    byId("readout").innerHTML = `
      <div class="big">${clock(sec)}</div>
      <div class="row">Vibration <b>${format(vibration)} mm/s</b></div>
      <div class="row">${t("Current", "Courant")} <b>${format(current)} A</b></div>
      <div class="row">${t("Belt speed", "Vitesse")} <b>${format(speed)} m/min</b></div>
      <p class="result">${t(en, qc)}</p>`;
  }
  for (const [sec, title] of [[19, t("First change", "Premier écart")], [21, t("Warning", "Alerte")], [60, t("Stop", "Arrêt")]]) {
    const jump = document.createElement("button");
    jump.type = "button";
    jump.textContent = title;
    jump.addEventListener("click", () => { timeline.value = sec; render(); });
    actions.append(jump);
  }
  timeline.addEventListener("input", render);
  render();
})();

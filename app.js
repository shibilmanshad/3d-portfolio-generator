(function () {
  "use strict";
  const { example, themes, normalize, generate } = Portfolio;
  const key = "orbit-portfolio-v1";
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const cloneExample = () => normalize(example);
  let state = cloneExample();
  try {
    const saved = localStorage.getItem(key);
    if (saved) state = normalize(JSON.parse(saved));
  } catch { /* Storage is optional. */ }

  let timer, toastTimer;
  function notice(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.hidden = true, 3200);
  }
  function persist() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      $("#save-status").textContent = "Saved locally";
    } catch { $("#save-status").textContent = "Storage unavailable"; }
  }
  function updatePreview() { $("#portfolio-preview").srcdoc = generate(state).replace("<head>", '<head><base href="about:srcdoc">'); }
  function changed() {
    persist();
    clearTimeout(timer);
    timer = setTimeout(updatePreview, 180);
  }
  function renderFields() {
    $$("[data-field]").forEach(el => {
      const value = state[el.dataset.field];
      if (el.type === "checkbox") el.checked = value;
      else el.value = value;
    });
    renderProjects();
    renderThemes();
    $("#remove-photo").hidden = !state.photo;
  }
  function renderProjects() {
    const list = $("#project-fields");
    list.replaceChildren();
    state.projects.forEach((project, index) => {
      const card = document.createElement("article");
      card.className = "project-field";
      const header = document.createElement("header");
      const title = document.createElement("strong");
      title.textContent = "Project " + (index + 1);
      const remove = document.createElement("button");
      remove.className = "text-button remove-project";
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", "Remove project " + (index + 1));
      remove.addEventListener("click", () => {
        state.projects.splice(index, 1);
        renderProjects();
        changed();
      });
      header.append(title, remove); card.append(header);
      const fields = [
        ["title", "Project name", 80], ["category","Category",80],
        ["description","Description",400], ["url","Project URL (optional)",300]
      ];
      for (const [field, label, limit] of fields) {
        const wrapper = document.createElement("label");
        wrapper.textContent = label;
        const input = document.createElement(field === "description" ? "textarea" : "input");
        if (field === "description") input.rows = 3;
        if (field === "url") { input.type = "url"; input.placeholder = "https://example.com"; }
        input.maxLength = limit;
        input.value = project[field];
        input.addEventListener("input", () => { project[field] = input.value; changed(); });
        wrapper.append(input); card.append(wrapper);
      }
      list.append(card);
    });
    if (!state.projects.length) {
      const empty = document.createElement("p");
      empty.textContent = "Add a project to showcase your work.";
      list.append(empty);
    }
    $("#add-project").disabled = state.projects.length >= 20;
  }
  function renderThemes() {
    const options = $("#theme-options");
    options.replaceChildren();
    Object.entries(themes).forEach(([id, theme]) => {
      const button = document.createElement("button");
      button.className = "theme" + (state.theme === id ? " active" : "");
      button.setAttribute("aria-pressed", String(state.theme === id));
      const swatches = document.createElement("span");
      swatches.className = "swatches";
      [theme.bg, theme.surface, theme.accent].forEach(color => {
        const swatch = document.createElement("i");
        swatch.style.backgroundColor = color;
        swatches.append(swatch);
      });
      button.append(swatches, document.createTextNode(theme.name));
      button.addEventListener("click", () => { state.theme = id; renderThemes(); changed(); options.querySelector(".active").focus(); });
      options.append(button);
    });
  }
  function download(filename, content, type) {
    const url = URL.createObjectURL(new Blob([content], {type}));
    const link = document.createElement("a");
    link.href = url; link.download = filename;
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  function slug() {
    return state.name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"") || "my";
  }

  $$(".tab").forEach(button => button.addEventListener("click", () => {
    $$(".tab").forEach(tab => {
      const active = tab === button;
      tab.classList.toggle("active",active);
      tab.setAttribute("aria-pressed",String(active));
      document.getElementById(tab.dataset.panel).hidden = !active;
    });
  }));
  $$("[data-field]").forEach(input => input.addEventListener("input", () => {
    state[input.dataset.field] = input.type === "checkbox" ? input.checked : input.value;
    changed();
  }));
  $$(".size-button").forEach(button => button.addEventListener("click", () => {
    $$(".size-button").forEach(b => {
      b.classList.toggle("active",b === button);
      b.setAttribute("aria-pressed",String(b === button));
    });
    $("#preview-stage").classList.toggle("mobile", button.dataset.size === "mobile");
  }));
  $("#photo-file").addEventListener("change", async event => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    try {
      const image = await createImageBitmap(file);
      const side = Math.min(image.width, image.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 400;
      const context = canvas.getContext("2d");
      context.fillStyle = "#fff";
      context.fillRect(0, 0, 400, 400);
      context.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 400, 400);
      state.photo = canvas.toDataURL("image/jpeg", 0.85);
      $("#remove-photo").hidden = false;
      changed(); notice("Photo added.");
    } catch { notice("Could not read that image."); }
  });
  $("#remove-photo").addEventListener("click", () => {
    state.photo = "";
    $("#remove-photo").hidden = true;
    changed();
  });
  $("#add-project").addEventListener("click", () => {
    if (state.projects.length >= 20) return;
    state.projects.push({title:"",category:"",description:"",url:""});
    renderProjects(); changed();
    $("#project-fields").lastElementChild.querySelector("input").focus();
  });
  $("#export-html").addEventListener("click", () => {
    download(slug()+"-portfolio.html",generate(state),"text/html;charset=utf-8");
    notice("Portfolio exported as a standalone HTML file.");
  });
  $("#save-json").addEventListener("click", () => {
    download(slug()+"-project.json",JSON.stringify({version:1,portfolio:state},null,2),"application/json;charset=utf-8");
    notice("Editable project downloaded.");
  });
  $("#import-button").addEventListener("click", () => $("#import-file").click());
  $("#import-file").addEventListener("change", async event => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    try {
      if (file.size > 1024*1024) throw new Error("File is too large.");
      const parsed = JSON.parse(await file.text());
      if (!parsed || parsed.version !== 1 || !parsed.portfolio || typeof parsed.portfolio !== "object" || Array.isArray(parsed.portfolio) || typeof parsed.portfolio.name !== "string" || !Array.isArray(parsed.portfolio.projects)) throw new Error("Invalid project file.");
      if (!confirm("Replace the current portfolio with this imported project?")) return;
      state = normalize(parsed.portfolio);
      renderFields(); changed(); notice("Project imported.");
    } catch (error) { notice("Import failed: " + error.message); }
  });
  $("#reset-project").addEventListener("click", () => {
    if (!confirm("Replace your current portfolio with the example?")) return;
    state = cloneExample(); renderFields(); changed(); notice("Example restored.");
  });
  $("#open-preview").addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([generate(state)],{type:"text/html;charset=utf-8"}));
    const link = document.createElement("a");
    link.target="_blank"; link.rel="noopener noreferrer"; link.href=url;
    document.body.append(link); link.click(); link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  });
  renderFields(); persist(); updatePreview();
})();

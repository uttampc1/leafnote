/** @file Floating writing tools, a persistent Pages entry point, and library-only Settings. */
(function () {
  "use strict";
  /** Reuse existing controls and state APIs without replacing editing or storage handlers. */
  function setup() {
    const app = $(".app"),
      api = window.LeafnoteApp,
      main = $(".app > main"),
      row = $(".canvas-row"),
      toolbar = $(".toolbar"),
      top = $(".topbar");
    let observer,
      generation = 0,
      resizeFrame = 0,
      signature = "";
    /** Create a labeled control with a safely assigned text value. */
    function button(id, label, action) {
      const el = document.createElement("button");
      el.type = "button";
      if (id) el.id = id;
      el.textContent = label;
      if (action) el.onclick = action;
      return el;
    }
    /** Resize after a deliberate layout change while preserving the active page position. */
    function resize() {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => api.resize());
    }
    /** Finish in-progress typing, ink, and board edits before changing views. */
    function finish() {
      api.finish();
      window.LeafBoard?.finish();
    }
    const dock = document.createElement("div");
    dock.className = "writing-dock";
    dock.append(toolbar);
    top.after(dock);
    $("#mobile").textContent = "‹ Library";
    $("#mobile").setAttribute("aria-label", "Open note library");
    // Keep familiar tool handlers; only change their visual order.
    const modes = $(".toolbar .modes");
    modes.prepend(modes.querySelector('[data-tool="pen"]'));
    const typing = modes.querySelector('[data-tool="text"]');
    modes.insertBefore(typing, $("#inkoptions"));
    const preferences = $("#toolsettings .inputbar");
    preferences.classList.add("drawing-preferences");
    $("#inkoptions").append(preferences);
    // Paper controls are available in Pages rather than in the tool palette.
    const paperSettings = $("#toolsettings");
    paperSettings.hidden = true;

    const pagesButton = button("showpages", "Pages", () =>
      setPages(panel.hidden),
    );
    pagesButton.setAttribute("aria-controls", "pagenavigator");
    pagesButton.setAttribute("aria-expanded", "false");
    top.insertBefore(pagesButton, $(".actions"));
    const panel = document.createElement("aside");
    panel.id = "pagenavigator";
    panel.hidden = true;
    panel.setAttribute("aria-label", "Document pages");
    const heading = document.createElement("div");
    heading.className = "page-navigator-heading";
    const label = document.createElement("h2");
    label.textContent = "Pages";
    heading.append(
      label,
      button("closepages", "Close", () => {
        setPages(false);
        pagesButton.focus();
      }),
    );
    const items = document.createElement("div");
    items.id = "navigatorpages";
    const pageTools = document.createElement("div");
    pageTools.className = "page-navigator-tools";
    const navigation = document.createElement("div");
    navigation.className = "page-navigator-position";
    navigation.append(
      $("#prevpage"),
      $("#pagenum").parentElement,
      $("#pagecount"),
      $("#nextpage"),
    );
    pageTools.append($("#pagepaper").parentElement, navigation, paperSettings);
    const zoom = $("#zoomout").parentElement;
    zoom.classList.add("page-navigator-zoom");
    pageTools.append(zoom, $("#pdfstatus"));
    panel.append(heading, pageTools, items);
    row.append(panel);
    /** Reveal page navigation; close review so small screens have one supporting panel. */
    function setPages(open) {
      finish();
      if (open && !$("#recognitionreview").hidden) $("#cancelreview").click();
      panel.hidden = !open;
      pagesButton.setAttribute("aria-expanded", String(open));
      row.classList.toggle("pages-open", open);
      if (open) renderPages();
      else observer?.disconnect();
      resize();
    }
    /** Render a visible thumbnail only when it enters the page navigator. */
    function preview(frame, note, index, ticket) {
      if (
        ticket !== generation ||
        !frame.isConnected ||
        frame.childNodes.length
      )
        return;
      frame.append(LeafPreview.render(note, index));
      if (note.pdf) window.LeafLibrary.previewPDF(note, index, frame);
    }
    /** Refresh page thumbnails and explicit page actions using current immutable page positions. */
    function renderPages() {
      observer?.disconnect();
      const note = data.notes.find((n) => n.id === current);
      if (!note) return;
      const pages = LeafSearch.pages(note),
        selected = api.pageIndex(),
        ticket = ++generation;
      signature = note.id + ":" + pages.length + ":" + selected;
      pagesButton.hidden = !!note.board;
      if (note.board) {
        panel.hidden = true;
        row.classList.remove("pages-open");
        pagesButton.setAttribute("aria-expanded", "false");
        return;
      }
      if (panel.hidden) return;
      if (window.IntersectionObserver)
        observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries)
              if (entry.isIntersecting) {
                observer.unobserve(entry.target);
                preview(
                  entry.target,
                  note,
                  Number(entry.target.dataset.index),
                  ticket,
                );
              }
          },
          { root: items, rootMargin: "120px" },
        );
      const fragment = document.createDocumentFragment();
      pages.forEach((page, index) => {
        const tile = document.createElement("article"),
          open = button("", "", async () => {
            if (current !== note.id) return;
            finish();
            await api.goToPage(index);
          }),
          frame = document.createElement("span"),
          number = document.createElement("span");
        tile.className = "navigator-page";
        tile.dataset.index = String(index);
        if (index === selected) tile.setAttribute("aria-current", "page");
        open.className = "navigator-page-open";
        open.setAttribute("aria-label", "Open page " + (index + 1));
        frame.className = "navigator-thumbnail";
        frame.dataset.index = String(index);
        frame.setAttribute("aria-hidden", "true");
        number.textContent = "Page " + (index + 1);
        open.append(frame, number);
        const actions = document.createElement("div");
        actions.className = "navigator-page-actions";
        actions.setAttribute("role", "group");
        actions.setAttribute("aria-label", "Actions for page " + (index + 1));
        /** Ignore detached controls after another operation replaced the note or order. */
        function run(action) {
          if (ticket === generation && current === note.id) return action();
        }
        /** Give each compact action a visible icon and a page-specific accessible label. */
        function actionButton(kind, label, path, action) {
          const control = button("", "", () => run(action)),
            svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"),
            mark = document.createElementNS(
              "http://www.w3.org/2000/svg",
              "path",
            );
          control.dataset.pageAction = kind;
          control.setAttribute("aria-label", label);
          control.title = label;
          for (const [key, value] of Object.entries({
            viewBox: "0 0 24 24",
            width: "21",
            height: "21",
            fill: "none",
            stroke: "currentColor",
            "stroke-width": "1.7",
            "stroke-linecap": "round",
            "stroke-linejoin": "round",
            "aria-hidden": "true",
          }))
            svg.setAttribute(key, value);
          mark.setAttribute("d", path);
          svg.append(mark);
          control.append(svg);
          return control;
        }
        const add = actionButton(
          "add",
          "Add page after page " + (index + 1),
          "M12 5v14M5 12h14",
          () => api.addPageAfter(index),
        );
        const up = actionButton(
          "up",
          "Move page " + (index + 1) + " up",
          "M12 19V5M6 11l6-6 6 6",
          () => api.movePage(index, index - 1),
        );
        up.disabled = index === 0;
        const down = actionButton(
          "down",
          "Move page " + (index + 1) + " down",
          "M12 5v14M6 13l6 6 6-6",
          () => api.movePage(index, index + 1),
        );
        down.disabled = index === pages.length - 1;
        const remove = actionButton(
          "delete",
          "Delete page " + (index + 1),
          "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7",
          () => api.deletePage(index),
        );
        remove.className = "danger";
        remove.disabled = pages.length === 1;
        actions.append(add, up, down, remove);
        tile.append(open, actions);
        fragment.append(tile);
      });
      const scroll = items.scrollTop;
      items.replaceChildren(fragment);
      items.scrollTop = scroll;
      for (const frame of items.querySelectorAll(".navigator-thumbnail")) {
        if (observer) observer.observe(frame);
        else preview(frame, note, Number(frame.dataset.index), ticket);
      }
    }

    // Library-only Settings reuses the same install, sync, and maintenance controls.
    const settings = document.createElement("dialog");
    settings.id = "settingsdialog";
    settings.setAttribute("aria-labelledby", "settingstitle");
    const settingsHead = document.createElement("div"),
      settingsTitle = document.createElement("h2");
    settingsHead.className = "settings-heading";
    settingsTitle.id = "settingstitle";
    settingsTitle.textContent = "Settings";
    const settingsButton = button("librarysettings", "Settings", () => {
      finish();
      $("#librarymore").open = false;
      if (!settings.open) settings.showModal();
    });
    settingsButton.setAttribute("aria-haspopup", "dialog");
    settingsButton.setAttribute("aria-controls", "settingsdialog");
    $(".library-top").insertBefore(settingsButton, $("#librarymore"));
    settingsHead.append(
      settingsTitle,
      button("closesettings", "Close", () => settings.close()),
    );
    const settingsBody = document.createElement("div");
    settingsBody.className = "library-settings-options";
    const modelButton = button("settingsmodels", "Language models", () => {
      settings.close();
      window.LeafLanguageModels.open();
    });
    const help = document.createElement("p");
    help.textContent =
      "Device preferences, offline availability, and your server connection.";
    settingsBody.append(modelButton);
    for (const id of [
      "maintenance",
      "serversync",
      "syncstatus",
      "installapp",
      "updateapp",
      "pwastatus",
      "gettingstarted",
    ])
      settingsBody.append($("#" + id));
    settings.append(settingsHead, help, settingsBody);
    document.body.append(settings);
    $("#librarymaintenance").remove();
    settings.addEventListener(
      "click",
      (event) => {
        if (
          event.target.closest(
            "#maintenance,#serversync,#installapp,#updateapp",
          )
        )
          settings.close();
      },
      true,
    );
    settings.addEventListener("close", () => settingsButton.focus());
    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        !document.querySelector("dialog[open]") &&
        !panel.hidden
      ) {
        setPages(false);
        pagesButton.focus();
      }
    });
    document.addEventListener("leafnote-page-changed", renderPages);
    document.addEventListener("leafnote-local-saved", () => {
      const note = data.notes.find((n) => n.id === current);
      if (
        note &&
        signature !==
          note.id + ":" + LeafSearch.pages(note).length + ":" + api.pageIndex()
      )
        renderPages();
    });
    new MutationObserver(() => {
      if (!$("#recognitionreview").hidden && !panel.hidden) setPages(false);
    }).observe($("#recognitionreview"), {
      attributes: true,
      attributeFilter: ["hidden"],
    });
    app.classList.add("floating-navigation");
    renderPages();
    resize();
  }
  if (window.LeafnoteApp?.ready) setup();
  else document.addEventListener("leafnote-ready", setup, { once: true });
})();

/* =====================================================================
 * 页面渲染脚本：读取 js/data.js 里的清单，自动生成图册页面。
 * 一般情况下不需要改这个文件；内容维护都在 data.js 里完成。
 * ===================================================================== */

(function () {
  "use strict";

  // 防呆：数据缺失时给出提示，避免整页空白
  if (typeof SITE_CONFIG === "undefined" || typeof PRODUCT_GROUPS === "undefined") {
    document.body.innerHTML = "<p style='padding:24px'>数据文件 data.js 未加载，请检查目录结构。</p>";
    return;
  }

  // ---------- 填充头图 ----------
  document.getElementById("hero-eyebrow").textContent = SITE_CONFIG.brand;
  document.getElementById("hero-title").textContent = SITE_CONFIG.title;
  document.getElementById("hero-subtitle").textContent = SITE_CONFIG.subtitle;

  // ---------- 填充页脚 ----------
  document.getElementById("footer-brand").textContent = SITE_CONFIG.footer.brand;
  document.getElementById("footer-note").textContent = SITE_CONFIG.footer.note;

  // ---------- 顶部导航 + 底部栏 + 侧边悬浮键：滚动时隐藏，停止后浮现 ----------
  var footerEl = document.getElementById("site-footer");
  var navEl = document.getElementById("site-nav");
  var sideBtns = document.getElementById("side-btns");
  var btnTop = document.getElementById("btn-top");
  var btnBottom = document.getElementById("btn-bottom");
  var chromeTimer = null;
  function showChrome() {
    footerEl.classList.add("show");
    navEl.classList.add("show");
    sideBtns.classList.add("show");
  }
  function hideChrome() {
    footerEl.classList.remove("show");
    navEl.classList.remove("show");
    sideBtns.classList.remove("show");
  }
  function updateSideBtns() {
    var atTop = window.scrollY <= 10;
    var atBottom = (window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 10;
    btnTop.classList.toggle("hidden", atTop);
    btnBottom.classList.toggle("hidden", atBottom);
  }
  window.addEventListener("scroll", function () {
    hideChrome();
    updateSpy();
    updateSideBtns();
    if (chromeTimer) clearTimeout(chromeTimer);
    chromeTimer = setTimeout(function () { showChrome(); updateSideBtns(); }, 200);
  }, { passive: true });
  showChrome();
  updateSideBtns();

  btnTop.addEventListener("click", function () {
    this.blur();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  btnBottom.addEventListener("click", function () {
    this.blur();
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
  });

  // ---------- 生成顶部锚点导航 ----------
  var navList = document.getElementById("nav-list");
  PRODUCT_GROUPS.forEach(function (group, gi) {
    var li = document.createElement("li");
    var a = document.createElement("a");
    a.href = "#" + group.id;
    a.setAttribute("data-index", gi);
    a.textContent = group.name;
    li.appendChild(a);
    navList.appendChild(li);
  });

  // ---------- 导航滚动高亮（scroll-spy）：滑到哪组亮哪组，旧项自动取消；到底部全消 ----------
  var spyLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  var spySections = [];
  var spyVisible = {};

  function currentSpyIndex() {
    // 优先取判定带内（IntersectionObserver 相交）的分组，取最后一个；否则用判定线兜底
    var intersect = [];
    PRODUCT_GROUPS.forEach(function (g, i) { if (spyVisible[i]) intersect.push(i); });
    var current = -1;
    if (intersect.length) {
      current = intersect[intersect.length - 1];
    } else {
      var line = window.innerHeight * 0.4;
      PRODUCT_GROUPS.forEach(function (g, i) {
        var sec = spySections[i];
        if (!sec) return;
        var r = sec.getBoundingClientRect();
        if (r.top <= line) current = i;
      });
    }
    var atBottom = (window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 40;
    if (atBottom) current = -1;
    return current;
  }
  function updateSpy() {
    var current = currentSpyIndex();
    spyLinks.forEach(function (a, i) {
      a.classList.toggle("active", i === current);
    });
  }
  function initSpyObserver() {
    spySections = PRODUCT_GROUPS.map(function (g) { return document.getElementById(g.id); });
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var idx = PRODUCT_GROUPS.findIndex(function (g) { return g.id === en.target.id; });
        spyVisible[idx] = en.isIntersecting;
      });
      updateSpy();
    }, { rootMargin: "-50% 0px -45% 0px" });
    spySections.forEach(function (s) { if (s) io.observe(s); });
  }

  // 点击导航：平滑滚到对应分组；先高亮目标，滚动/继续滑动后由 spy 接管，滑到哪亮哪
  navList.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a") : null;
    if (!a || !navList.contains(a)) return;
    e.preventDefault();
    var sec = document.getElementById(a.getAttribute("href").slice(1));
    var idx = parseInt(a.getAttribute("data-index"), 10);
    spyLinks.forEach(function (x, i) { x.classList.toggle("active", i === idx); });
    if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // ---------- 生成分组与产品卡片 ----------
  var main = document.getElementById("catalog");
  var allItems = [];

  PRODUCT_GROUPS.forEach(function (group, gi) {
    var section = document.createElement("section");
    section.id = group.id;

    var secHead = document.createElement("div");
    secHead.className = "sec-head";

    var idx = document.createElement("span");
    idx.className = "idx";
    idx.textContent = String(gi + 1).padStart(2, "0");

    var h2 = document.createElement("h2");
    h2.textContent = group.name;

    var line = document.createElement("span");
    line.className = "line";

    secHead.appendChild(idx);
    secHead.appendChild(h2);
    secHead.appendChild(line);

    var grid = document.createElement("div");
    grid.className = "grid";

    group.items.forEach(function (item) {
      var card = document.createElement("article");
      card.className = "card";

      var imgbox = document.createElement("div");
      imgbox.className = "imgbox";

      var img = document.createElement("img");
      img.src = item.image;
      img.alt = item.name;
      img.addEventListener("load", updateSpy);
      imgbox.appendChild(img);
      allItems.push({ src: item.image, alt: item.name });

      var cap = document.createElement("div");
      cap.className = "cap";

      var name = document.createElement("span");
      name.className = "name";
      name.textContent = item.name;

      var tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = item.tag || "";

      cap.appendChild(name);
      cap.appendChild(tag);

      card.appendChild(imgbox);
      card.appendChild(cap);
      grid.appendChild(card);
    });

    section.appendChild(secHead);
    section.appendChild(grid);
    main.appendChild(section);
  });

  initSpyObserver();
  updateSpy();
  updateSideBtns();
  window.addEventListener("resize", function () { updateSpy(); updateSideBtns(); });
  window.addEventListener("load", function () { updateSpy(); updateSideBtns(); });

  /* =====================================================================
   * 图片大图查看（灯箱）：点击图片单独全屏显示，双指/滚轮缩放、拖动平移，
   * 再次点击或按 ESC / 点关闭按钮返回列表。
   * ===================================================================== */
  var lightbox = document.getElementById("lightbox");
  var lightboxStage = document.getElementById("lightbox-stage");
  var lightboxClose = document.getElementById("lightbox-close");
  var lightboxPrev = document.getElementById("lightbox-prev");
  var lightboxNext = document.getElementById("lightbox-next");
  var lightboxImg = document.createElement("img");
  lightboxImg.id = "lightbox-img";

  var MIN_SCALE = 1, MAX_SCALE = 3;
  var scale = 1, tx = 0, ty = 0;
  var currentIndex = 0;

  function applyTransform() {
    lightboxImg.style.transform = "translate(" + tx + "px," + ty + "px) scale(" + scale + ")";
  }
  function resetZoom() {
    scale = 1; tx = 0; ty = 0; applyTransform();
  }
  function setScale(next) {
    scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, next));
    if (scale === 1) { tx = 0; ty = 0; }
    applyTransform();
  }
  function showAt(i) {
    currentIndex = (i + allItems.length) % allItems.length;
    var item = allItems[currentIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt || "";
    resetZoom();
  }
  function openLightbox(index) {
    if (!lightboxImg.parentNode) lightboxStage.appendChild(lightboxImg);
    showAt(index);
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    hideChrome();
  }
  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    lightboxImg.src = "";
    if (lightboxImg.parentNode) lightboxImg.parentNode.removeChild(lightboxImg);
    showChrome();
  }

  // 列表图片点击（事件委托）
  main.addEventListener("click", function (e) {
    var t = e.target;
    if (t && t.tagName === "IMG") {
      var idx = -1;
      for (var k = 0; k < allItems.length; k++) {
        if (allItems[k].src === t.getAttribute("src")) { idx = k; break; }
      }
      if (idx >= 0) openLightbox(idx);
    }
  });

  // 关闭按钮 / ESC / 点空白处关闭
  lightboxClose.addEventListener("click", closeLightbox);

  // 上一张 / 下一张（按钮）
  lightboxPrev.addEventListener("click", function (e) { e.stopPropagation(); showAt(currentIndex - 1); });
  lightboxNext.addEventListener("click", function (e) { e.stopPropagation(); showAt(currentIndex + 1); });

  document.addEventListener("keydown", function (e) {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") showAt(currentIndex - 1);
    else if (e.key === "ArrowRight") showAt(currentIndex + 1);
  });
  lightboxStage.addEventListener("click", function (e) {
    if (e.target === lightboxStage) closeLightbox();
  });

  // 桌面端滚轮缩放
  lightboxStage.addEventListener("wheel", function (e) {
    if (!lightbox.classList.contains("open")) return;
    e.preventDefault();
    setScale(scale * (e.deltaY < 0 ? 1.1 : 0.9));
  }, { passive: false });

  // ---- 触摸：双指捏合缩放 + 单指拖动平移 + 单击关闭/复位 ----
  var touch = { startX: 0, startY: 0, lastX: 0, lastY: 0, startDist: 0, startScale: 1, moved: false, startTime: 0 };

  function pinchDistance(touches) {
    var dx = touches[0].clientX - touches[1].clientX;
    var dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  lightboxStage.addEventListener("touchstart", function (e) {
    if (!lightbox.classList.contains("open")) return;
    touch.moved = false;
    touch.startTime = Date.now();
    if (e.touches.length === 1) {
      touch.startX = touch.lastX = e.touches[0].clientX;
      touch.startY = touch.lastY = e.touches[0].clientY;
    } else if (e.touches.length === 2) {
      touch.startDist = pinchDistance(e.touches);
      touch.startScale = scale;
    }
  }, { passive: true });

  lightboxStage.addEventListener("touchmove", function (e) {
    if (!lightbox.classList.contains("open")) return;
    e.preventDefault();
    if (e.touches.length === 1 && scale > 1) {
      tx += e.touches[0].clientX - touch.lastX;
      ty += e.touches[0].clientY - touch.lastY;
      touch.lastX = e.touches[0].clientX;
      touch.lastY = e.touches[0].clientY;
      touch.moved = true;
      lightboxImg.classList.add("dragging");
      applyTransform();
    } else if (e.touches.length === 2) {
      var d = pinchDistance(e.touches);
      if (touch.startDist > 0) {
        setScale(touch.startScale * (d / touch.startDist));
        touch.moved = true;
      }
    }
  }, { passive: false });

  lightboxStage.addEventListener("touchend", function (e) {
    if (!lightbox.classList.contains("open")) return;
    lightboxImg.classList.remove("dragging");
    var dt = Date.now() - touch.startTime;
    var up = e.changedTouches[0];
    var dx = up.clientX - touch.startX;
    var dy = up.clientY - touch.startY;
    var absX = Math.abs(dx), absY = Math.abs(dy);
    var isTap = !touch.moved && Math.sqrt(dx * dx + dy * dy) < 10 && dt < 300;
    if (e.touches.length === 0) {
      // 未放大时，左右滑动切换上一张 / 下一张
      if (scale === 1 && absX > 50 && absY < 30) {
        if (dx < 0) { showAt(currentIndex + 1); } else { showAt(currentIndex - 1); }
      } else if (isTap) {
        if (scale > 1) { resetZoom(); } else { closeLightbox(); }
      }
    }
  });

  // ---- 桌面鼠标：放大后拖动平移，单击关闭/复位 ----
  var mouse = { down: false, moved: false, lastX: 0, lastY: 0 };
  lightboxImg.addEventListener("mousedown", function (e) {
    if (!lightbox.classList.contains("open")) return;
    mouse.down = true; mouse.moved = false;
    mouse.lastX = e.clientX; mouse.lastY = e.clientY;
    lightboxImg.classList.add("dragging");
  });
  window.addEventListener("mousemove", function (e) {
    if (!mouse.down) return;
    if (Math.abs(e.clientX - mouse.lastX) + Math.abs(e.clientY - mouse.lastY) > 3) mouse.moved = true;
    tx += e.clientX - mouse.lastX;
    ty += e.clientY - mouse.lastY;
    mouse.lastX = e.clientX; mouse.lastY = e.clientY;
    applyTransform();
  });
  window.addEventListener("mouseup", function () {
    mouse.down = false;
    lightboxImg.classList.remove("dragging");
  });
  lightboxImg.addEventListener("click", function (e) {
    e.stopPropagation();
    if (mouse.moved) return;
    if (scale > 1) { resetZoom(); } else { closeLightbox(); }
  });
})();

(function () {
  "use strict";

  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
    } else {
      callback();
    }
  }

  function renderTrustindexFallback() {
    document.querySelectorAll("template[id^='trustindex-']").forEach(function (template) {
      var host = template.closest(".elementor-widget-container") || template.parentElement;
      var renderedWidget = host ? Array.prototype.slice.call(host.querySelectorAll(".ti-widget-container")).some(function (node) {
        return !node.closest("template");
      }) : false;

      if (!host || renderedWidget) {
        return;
      }

      var fragment = template.content.cloneNode(true);
      fragment.querySelectorAll("trustindex-image").forEach(function (node) {
        var img = document.createElement("img");
        Array.prototype.slice.call(node.attributes).forEach(function (attr) {
          if (attr.name === "data-imgurl") {
            img.setAttribute("src", attr.value);
          } else {
            img.setAttribute(attr.name, attr.value);
          }
        });
        node.replaceWith(img);
      });

      var loader = host.querySelector("[data-template-id='" + template.id + "']");
      host.insertBefore(fragment, loader || null);
    });
  }

  // ========== SLIDER DE TESTIMONIOS CON SOPORTE TÁCTIL ==========
  function initTrustindexSlider() {
    document.querySelectorAll(".ti-widget .ti-reviews-container").forEach(function (container) {
      var wrapper = container.querySelector(".ti-reviews-container-wrapper");
      var items = wrapper ? Array.prototype.slice.call(wrapper.querySelectorAll(".ti-review-item")) : [];
      if (!wrapper || items.length < 2) {
        return;
      }

      var index = 0;
      var perView = function () {
        if (window.matchMedia("(max-width: 767px)").matches) {
          return 1;
        }
        if (window.matchMedia("(max-width: 1023px)").matches) {
          return 2;
        }
        return 3;
      };

      var update = function () {
        var shift = 100 / perView();
        items.forEach(function (item) {
          item.style.transform = "translateX(-" + index * shift + "%)";
          item.style.transition = "transform 0.3s ease";
        });
        var dot = container.querySelector(".ti-controls-line .dot");
        if (dot) {
          var max = Math.max(1, items.length - perView() + 1);
          dot.style.width = Math.max(18, 150 / max) + "px";
          dot.style.left = (index / max) * 150 + "px";
        }
      };

      var go = function (step) {
        var maxIndex = Math.max(0, items.length - perView());
        index = (index + step + maxIndex + 1) % (maxIndex + 1);
        update();
      };

      // Flechas de navegación
      var next = container.querySelector(".ti-next");
      var prev = container.querySelector(".ti-prev");
      if (next) next.addEventListener("click", function () { go(1); });
      if (prev) prev.addEventListener("click", function () { go(-1); });

      // ===== SOPORTE PARA DESLIZAMIENTO TÁCTIL (SWIPE) =====
      var touchStartX = 0;
      var touchEndX = 0;

      wrapper.addEventListener("touchstart", function (e) {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });

      wrapper.addEventListener("touchmove", function (e) {
        e.preventDefault(); // Evita scroll mientras deslizas el slider
      }, { passive: false });

      wrapper.addEventListener("touchend", function (e) {
        touchEndX = e.changedTouches[0].screenX;
        var diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 30) { // umbral mínimo para considerar swipe
          go(diff > 0 ? 1 : -1);
        }
      }, { passive: true });

      window.addEventListener("resize", update);
      update();
    });
  }

  // ========== MENÚ HAMBURGUESA ORIGINAL ==========
  // (No inyectamos nada extra, el CSS existente lo maneja)

  function initTabsFallback() {
    document.querySelectorAll(".e-n-tabs").forEach(function (tabs) {
      var buttons = Array.prototype.slice.call(tabs.querySelectorAll(".e-n-tabs-heading .e-n-tab-title[role='tab']"));
      var panels = Array.prototype.slice.call(tabs.querySelectorAll(".e-n-tabs-content > [role='tabpanel']"));
      var activate = function (button) {
        var targetId = button.getAttribute("aria-controls");
        tabs.classList.add("e-activated");

        buttons.forEach(function (other) {
          var selected = other === button;
          other.setAttribute("aria-selected", selected ? "true" : "false");
          other.setAttribute("tabindex", selected ? "0" : "-1");
        });

        panels.forEach(function (panel) {
          var active = panel.id === targetId;
          panel.classList.toggle("e-active", active);
          panel.toggleAttribute("hidden", !active);
          panel.setAttribute("aria-hidden", active ? "false" : "true");
        });
      };

      buttons.forEach(function (button) {
        button.addEventListener("click", function (event) {
          event.preventDefault();
          event.stopPropagation();
          activate(button);
        }, true);

        button.addEventListener("keydown", function (event) {
          var currentIndex = buttons.indexOf(button);
          var nextIndex = currentIndex;
          if (event.key === "ArrowRight" || event.key === "ArrowDown") {
            nextIndex = (currentIndex + 1) % buttons.length;
          } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
            nextIndex = (currentIndex - 1 + buttons.length) % buttons.length;
          } else if (event.key === "Home") {
            nextIndex = 0;
          } else if (event.key === "End") {
            nextIndex = buttons.length - 1;
          } else if (event.key !== "Enter" && event.key !== " ") {
            return;
          }

          event.preventDefault();
          activate(buttons[nextIndex]);
          buttons[nextIndex].focus();
        });
      });

      var selected = buttons.find(function (button) {
        return button.getAttribute("aria-selected") === "true";
      }) || buttons[0];
      if (selected) {
        activate(selected);
      }
    });
  }

  function initAreaButtonsFallback() {
    document.querySelectorAll("#areas a.elementor-button[href]").forEach(function (link) {
      link.addEventListener("click", function (event) {
        var href = link.getAttribute("href");
        if (!href || href.charAt(0) === "#") {
          return;
        }
        event.stopPropagation();
      }, true);
    });
  }

  function disableBrokenSrcsets() {
    document.querySelectorAll("img[srcset*='arballo-abogados-plan-localwp.local']").forEach(function (img) {
      img.removeAttribute("srcset");
      img.removeAttribute("sizes");
    });
  }

  ready(function () {
    disableBrokenSrcsets();
    renderTrustindexFallback();
    initTrustindexSlider();
    initTabsFallback();
    initAreaButtonsFallback();

    // Forzar visibilidad de la imagen de inicio
    var imagenInicio = document.querySelector('.elementor-element-5eed9a5e');
    if (imagenInicio) {
        imagenInicio.classList.remove('elementor-invisible');
        imagenInicio.style.animation = 'none';
        imagenInicio.style.opacity = '1';
        imagenInicio.style.transform = 'none';
    }
  });
})();

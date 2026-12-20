/**
 * Made with love by Designfreaks.net
 * Do not redistribute or modify without permission.
 */

// Core Logic: It is best to leave this part as it is
function initTooltips(userConfig = {}) {
   // Defaults (DO NOT change these!)
   const config = Object.assign({ selector: '[title]', tooltipClass: 'custom-tooltip', position: 'bottom right', offset: 10, animate: true, allowHTML: false }, userConfig);

   // Create and add the tooltip element to the page
   let tooltip = document.createElement('div');
   tooltip.className = config.tooltipClass;

   // Assign an ID and role for accessibility linking
   tooltip.id = 'df-custom-tooltip';
   tooltip.setAttribute('role', 'tooltip');

   if (config.animate) {
      tooltip.style.transition = 'opacity 0.2s ease, visibility 0.2s';
   }
   document.body.appendChild(tooltip);

   // Helper to set if HTML is allowed within tooltips
   const setContent = (content) => {
      if (config.allowHTML) {
         tooltip.innerHTML = content;
      } else {
         tooltip.textContent = content;
      }
   };

   // Convert selector to string if it's an array
   const selectorString = Array.isArray(config.selector) ?
      config.selector.join(',') :
      config.selector;

   // Find and set up each target element
   const elements = document.querySelectorAll(selectorString);

   elements.forEach(el => {
      const titleText = el.getAttribute('title');
      if (!titleText) return;

      // Ensure we don't conflict with existing accessibility attributes
      const hasAria = el.hasAttribute('aria-label') ||
         el.hasAttribute('aria-labelledby') ||
         el.hasAttribute('aria-describedby');

      // Link the element to the tooltip for screen readers if no label exists
      if (!hasAria) {
         el.setAttribute('aria-describedby', tooltip.id);
      }

      // Move title to data-title and remove the native title attribute
      el.setAttribute('data-title', titleText);
      el.removeAttribute('title');

      // Calculate and apply the correct position
      const updatePosition = (e) => {
         const offset = config.offset;
         let left, top;

         // If triggered by keyboard (focus), use element bounds instead of pointer position
         if (e && e.type === 'focus') {
            const rect = el.getBoundingClientRect();
            left = rect.left + rect.width / 2;
            top = rect.top + rect.height / 2;
         } else {
            left = e.clientX;
            top = e.clientY;
         }

         // Horizontal alignment
         if (config.position.includes('right')) left += offset;
         else if (config.position.includes('left')) left -= (tooltip.offsetWidth + offset);
         else left -= (tooltip.offsetWidth / 2);

         // Vertical alignment
         if (config.position.includes('bottom')) top += offset;
         else if (config.position.includes('top')) top -= (tooltip.offsetHeight + offset);
         else top -= (tooltip.offsetHeight / 2);

         // Viewport edge detection
         const padding = 5;
         const maxX = window.innerWidth - tooltip.offsetWidth - padding;
         const maxY = window.innerHeight - tooltip.offsetHeight - padding;

         // Prevent the tooltip from leaving the screen
         left = Math.max(padding, Math.min(left, maxX));
         top = Math.max(padding, Math.min(top, maxY));

         tooltip.style.left = left + 'px';
         tooltip.style.top = top + 'px';
      };

      // Show tooltip on keyboard focus
      el.addEventListener('focus', (e) => {
         setContent(el.getAttribute('data-title'));
         tooltip.classList.add('visible');
         updatePosition(e);
      });

      // Hide tooltip when focus is lost
      el.addEventListener('blur', () => {
         tooltip.classList.remove('visible');
      });

      // Show tooltip on pointer down (mobile tap) or pointer enter (mouse hover)
      el.addEventListener('pointerdown', (e) => {
         setContent(el.getAttribute('data-title'));
         tooltip.classList.add('visible');
         updatePosition(e);
      });

      el.addEventListener('pointerenter', (e) => {
         if (e.pointerType === 'mouse') {
            setContent(el.getAttribute('data-title'));
            tooltip.classList.add('visible');
         }
      });

      // Follow pointer movement
      el.addEventListener('pointermove', (e) => {
         updatePosition(e);
      });

      // Hide tooltip on pointer leave
      el.addEventListener('pointerleave', (e) => {
         if (e.pointerType === 'mouse') {
            tooltip.classList.remove('visible');
         }
      });

      el.addEventListener('click', () => {
         tooltip.classList.remove('visible');
      });
   });

   // Hide tooltip on scroll or clicking elsewhere
   const hideAll = () => tooltip.classList.remove('visible');

   window.addEventListener('scroll', hideAll, {
      passive: true
   });
   window.addEventListener('wheel', hideAll, {
      passive: true
   });

   document.addEventListener('pointerdown', (e) => {
      const isTrigger = [...elements].some(el => el.contains(e.target));
      if (!isTrigger) hideAll();
   });
}
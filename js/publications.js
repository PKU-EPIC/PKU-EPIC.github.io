(function () {
  'use strict';

  /**
   * @description Initialize publication modes using stable IDs and existing card nodes.
   * @returns {void} No return value.
   */
  function initializePublications() {
    // Local snapshot is loaded before this script; an incomplete mapping leaves the full static list readable.
    var data = window.PUBLICATIONS_DATA;
    var list = document.getElementById('publication-list');
    if (!data || !list) return;
    // Controls belong to this section only; neither site needs a framework or a remote data request.
    var section = list.closest('.main-selected');
    var controls = section.querySelector('.publications-controls');
    var more = section.querySelector('.publications-more');
    var units = new Map();
    list.querySelectorAll('.publication-unit').forEach(function (unit) {
      units.set(unit.dataset.publicationId, unit);
    });
    if (units.size !== data.papers.length || data.papers.some(function (paper) { return !units.has(paper.id); })) {
      console.error('Publication metadata does not match the static cards.');
      return;
    }
    // Every mode starts with ten papers; group navigation explicitly expands the complete mode.
    var mode = 'selected';
    var expanded = false;

    /**
     * @description Resolve an English year or topic to its stable navigation anchor.
     * @param {string} kind Group mode, date or topic.
     * @param {string} value Displayed group label.
     * @returns {string} Stable fragment ID independent of language selection.
     */
    function groupId(kind, value) {
      return 'publication-' + (kind === 'date' ? 'year-' : 'topic-') + value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
    }

    /**
     * @description Get all papers in the selected mode, retaining spreadsheet order within each group.
     * @returns {Array<Object>} Papers sorted for the current mode.
     */
    function orderedPapers() {
      if (mode === 'selected') return data.papers.filter(function (paper) { return paper.selected; });
      // A stable group list keeps old years last and prevents topic labels from changing display order.
      var groups = mode === 'date' ? data.years : data.topics;
      return groups.reduce(function (papers, group) {
        return papers.concat(data.papers.filter(function (paper) { return paper[mode === 'date' ? 'year' : 'topic'] === group; }));
      }, []);
    }

    /**
     * @description Reorder existing paper/citation units and expose the current mode's visible prefix.
     * @returns {void} No return value.
     */
    function render() {
      // Detach rather than clone cards, so BibTeX IDs, video observers and links remain intact.
      var fragment = document.createDocumentFragment();
      var papers = orderedPapers();
      var visibleCount = expanded ? papers.length : Math.min(10, papers.length);
      var lastGroup = null;
      list.querySelectorAll('.publication-group-title').forEach(function (heading) { heading.remove(); });
      units.forEach(function (unit) { unit.hidden = true; });
      papers.forEach(function (paper, index) {
        // Only headings preceding visible papers are shown; headings never consume a paper slot.
        var group = mode === 'date' ? paper.year : paper.topic;
        if (mode !== 'selected' && index < visibleCount && group !== lastGroup) {
          var heading = document.createElement('h3');
          heading.className = 'publication-group-title';
          heading.id = groupId(mode, group);
          heading.textContent = group;
          fragment.append(heading);
          lastGroup = group;
        }
        var unit = units.get(paper.id);
        unit.hidden = index >= visibleCount;
        fragment.append(unit);
      });
      // Keep non-selected cards in the DOM for static links and existing observers, but hidden.
      units.forEach(function (unit) { if (!fragment.contains(unit)) fragment.append(unit); });
      list.replaceChildren(fragment);
      controls.querySelectorAll('[data-publication-mode]').forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.dataset.publicationMode === mode));
      });
      more.textContent = expanded ? 'Show Less' : 'Show More';
      more.setAttribute('aria-expanded', String(expanded));
      more.hidden = papers.length <= 10;
      // A video hidden by filtering should stop immediately, even before IntersectionObserver runs.
      units.forEach(function (unit) {
        if (unit.hidden) unit.querySelectorAll('video').forEach(function (video) { video.pause(); });
      });
    }

    /**
     * @description Scroll to a rendered target while preserving the site's fixed-header clearance.
     * @param {HTMLElement} target Existing section or group heading.
     * @returns {void} No return value.
     */
    function scrollToTarget(target) {
      window.scrollTo({ top: Math.max(0, target.getBoundingClientRect().top + window.scrollY - 90), behavior: 'smooth' });
    }

    /**
     * @description Display a grouped mode in full and locate its requested group.
     * @param {string} kind Date or topic mode.
     * @param {string} value Group label from the local configuration.
     * @param {boolean} updateHistory Whether this is a user navigation action.
     * @returns {void} No return value.
     */
    function navigateGroup(kind, value, updateHistory) {
      mode = kind;
      expanded = true;
      render();
      var id = groupId(kind, value);
      if (updateHistory && window.location.hash !== '#' + id) window.history.pushState(null, '', '#' + id);
      var target = document.getElementById(id);
      if (target) scrollToTarget(target);
    }

    /**
     * @description Restore a grouped view or reveal a paper when a direct or historical fragment is visited.
     * @returns {void} No return value.
     */
    function syncHash() {
      var id;
      try { id = decodeURIComponent(window.location.hash.slice(1)); } catch (_) { return; }
      if (!id) return;
      var year = data.years.find(function (value) { return groupId('date', value) === id; });
      if (year) { navigateGroup('date', year, false); return; }
      var topic = data.topics.find(function (value) { return groupId('topic', value) === id; });
      if (topic) { navigateGroup('topic', topic, false); return; }
      var target = document.getElementById(id);
      var unit = target && target.closest('.publication-unit');
      if (unit && unit.hidden) {
        mode = 'date';
        expanded = true;
        render();
        scrollToTarget(target);
      }
    }

    controls.addEventListener('click', function (event) {
      var button = event.target.closest('[data-publication-mode]');
      if (button) {
        mode = button.dataset.publicationMode;
        expanded = false;
        render();
        // Replace an obsolete group fragment so refresh does not undo the mode explicitly chosen.
        window.history.replaceState(null, '', window.location.pathname + window.location.search + '#publications');
        return;
      }
      var link = event.target.closest('[data-publication-year], [data-publication-topic]');
      if (!link) return;
      event.preventDefault();
      navigateGroup(link.dataset.publicationYear ? 'date' : 'topic', link.dataset.publicationYear || link.dataset.publicationTopic, true);
    });
    more.addEventListener('click', function () {
      expanded = !expanded;
      render();
      if (!expanded) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search + '#publications');
        scrollToTarget(controls);
      }
    });
    window.addEventListener('hashchange', syncHash);
    window.addEventListener('popstate', syncHash);
    controls.hidden = false;
    render();
    syncHash();
  }

  document.addEventListener('DOMContentLoaded', initializePublications);
})();

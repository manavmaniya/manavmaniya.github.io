
    // Cache the search input once so repeated keystrokes do not query the document again.
    const searchInput = document.querySelector("#project-search");
    // Cache all project cards so the search can filter the existing elements efficiently.
    const projectCards = [...document.querySelectorAll(".project-card")];
    // Cache the live count so assistive technology can announce updated search results.
    const projectCount = document.querySelector("#project-count");
    // Cache the empty-state message that appears when no projects match the query.
    const emptyState = document.querySelector("#empty-state");
    // Cache the footer year element to avoid hard-coding a year that becomes outdated.
    const currentYear = document.querySelector("#current-year");

    // Filter cards by their visible text and their additional search keywords.
    function filterProjects(query) {
      // Normalize user input once so the search is case-insensitive and whitespace-tolerant.
      const normalizedQuery = query.trim().toLocaleLowerCase();
      // Track how many cards remain visible after filtering.
      let visibleCount = 0;

      // Check every project card against its title, description, and data-search keywords.
      for (const card of projectCards) {
        // Combine visible text and optional keywords into one searchable string.
        const searchableText = `${card.textContent} ${card.dataset.search ?? ""}`.toLocaleLowerCase();
        // Decide whether this card matches the normalized search query.
        const isMatch = searchableText.includes(normalizedQuery);
        // Hide non-matching cards without changing their original order in the document.
        card.hidden = !isMatch;
        // Increase the visible result count only when the card matches.
        if (isMatch) visibleCount += 1;
      }

      // Update the result count with singular or plural wording as appropriate.
      projectCount.textContent = `${String(visibleCount).padStart(2, "0")} project${visibleCount === 1 ? "" : "s"} available`;
      // Reveal the empty-state message only when the search returns no matching cards.
      emptyState.hidden = visibleCount !== 0;
      // Keep the empty-state display style consistent with its CSS grid placement.
      emptyState.style.display = visibleCount === 0 ? "block" : "none";
    }

    // React to input events so typing, clearing, and mobile keyboards all update the results.
    searchInput?.addEventListener("input", (event) => filterProjects(event.currentTarget.value));
    // Set the footer year from the visitor's local clock so the copyright date stays current.
    currentYear.textContent = String(new Date().getFullYear());
  
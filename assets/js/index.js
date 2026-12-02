$(function () {
  "use strict";
  // HIRE ME CARD ENTRANCE TRANSITION START HERE
  const $hireCard = $(".hire-card");
  if ($hireCard.length) {
    setTimeout(() => $hireCard.addClass("carousel-active"), 150);
  }
  // HIRE ME CARD ENTRANCE TRANSITION START HERE

  // EXPERIENCE CARD SWAP (Parallel Slide & Anti-Jitter) START HERE
  const $row = $(".exp-carousel-swap-row");
  const $devCard = $('[data-swap-role="dev"]');
  const $trainerCard = $('[data-swap-role="trainer"]');
  const $cards = $devCard.add($trainerCard);

  let isAnimating = false;
  let pendingLeave = false;
  let lockTimer = null;
  const ANIMATION_DURATION = 750;

  function measureDistance() {
    if (!$row.length || !$devCard.length || !$trainerCard.length) return;

    const wasActive = $row.hasClass("swap-active");
    if (wasActive) {
      $cards.css("transition", "none");
      $row.removeClass("swap-active");
    }

    const swapDistance =
      $trainerCard[0].getBoundingClientRect().left -
      $devCard[0].getBoundingClientRect().left;
    $row[0].style.setProperty("--swap-distance", `${swapDistance}px`);

    if (wasActive) {
      void $row[0].offsetWidth;
      $cards.css("transition", "");
      $row.addClass("swap-active");
    }
  }

  function setHoveredCard($targetCard) {
    $cards.removeClass("hovered-card");
    if ($targetCard && $targetCard.length) {
      $targetCard.addClass("hovered-card");
    }
  }

  function startSwap($targetCard) {
    pendingLeave = false;
    setHoveredCard($targetCard);

    if (!$row.length || $row.hasClass("swap-active")) return;

    isAnimating = true;
    $row.addClass("swap-active");

    clearTimeout(lockTimer);
    lockTimer = setTimeout(() => {
      isAnimating = false;
      if (pendingLeave) {
        pendingLeave = false;
        $row.removeClass("swap-active");
        setHoveredCard(null);
      }
    }, ANIMATION_DURATION);
  }

  function requestReturn() {
    if (!$row.length || !$row.hasClass("swap-active")) {
      setHoveredCard(null);
      return;
    }

    if (isAnimating) {
      pendingLeave = true;
      return;
    }

    $row.removeClass("swap-active");
    setHoveredCard(null);
  }

  $cards
    .on("mouseenter", function () {
      startSwap($(this));
    })
    .on("mouseleave", requestReturn);

  $row.on("mouseleave", function (e) {
    if (!$.contains(this, e.relatedTarget)) {
      requestReturn();
    }
  });

  measureDistance();
  $(window).on("resize", measureDistance);
  // EXPERIENCE CARD SWAP (Parallel Slide & Anti-Jitter) END HERE

  // GLOBAL TEXTAREA WORD LIMIT VALIDATION START HERE
  const MAX_WORDS = 120;
  function validateTextarea($textarea) {
    const textarea = $textarea[0];
    const id = textarea.id;
    const $container = $textarea.closest(".col-md-12, .mb-4, .form-group");

    const $feedback = $(`#${id}-feedback`).length
      ? $(`#${id}-feedback`)
      : $container.find(".invalid-feedback").first();

    const $counter = $(`#${id}-count`).length
      ? $(`#${id}-count`)
      : $container.find("small").first();

    if (!$textarea.data("defaultFeedback")) {
      $textarea.data(
        "defaultFeedback",
        $feedback.length
          ? $feedback.text().trim()
          : `Please enter a valid message (Max ${MAX_WORDS} words).`,
      );
    }

    const trimmed = $textarea.val().trim();
    const count = trimmed ? trimmed.split(/\s+/).length : 0;
    const isOverLimit = count > MAX_WORDS;
    const isEmptyRequired = textarea.required && count === 0;

    if (isEmptyRequired) {
      textarea.setCustomValidity("Empty");
    } else if (isOverLimit) {
      textarea.setCustomValidity("Too many words");
    } else {
      textarea.setCustomValidity("");
    }

    if ($counter.length) {
      $counter
        .text(`${count} / ${MAX_WORDS} words`)
        .toggleClass("text-danger", isOverLimit)
        .toggleClass("text-success", !isOverLimit);
    }

    if ($feedback.length) {
      $feedback.text(
        isOverLimit
          ? `Maximum ${MAX_WORDS} words allowed (currently ${count} words).`
          : $textarea.data("defaultFeedback"),
      );
    }
  }

  const $textareas = $("textarea[id]");

  $textareas.each(function () {
    const $ta = $(this);
    validateTextarea($ta);

    $ta.on("input", function () {
      validateTextarea($ta);
    });

    const $form = $ta.closest("form");
    if ($form.length) {
      $form.on("reset", function () {
        setTimeout(() => validateTextarea($ta), 0);
      });
    }
  });
  // GLOBAL TEXTAREA WORD LIMIT VALIDATION START HERE

  // BOOTSTRAP FORM VALIDATION START HERE
  $(".needs-validation").on("submit", function (event) {
    const form = this;
    $(form)
      .find("textarea[id]")
      .each(function () {
        validateTextarea($(this));
      });

    if (!form.checkValidity()) {
      event.preventDefault();
      event.stopPropagation();
    }

    $(form).addClass("was-validated");
  });
  // BOOTSTRAP FORM VALIDATION END HERE
});

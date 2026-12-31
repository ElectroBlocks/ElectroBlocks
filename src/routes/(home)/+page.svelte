<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import {
    mdiArrowRight,
    mdiCheckCircleOutline,
    mdiChip,
    mdiCodeBraces,
    mdiFolderOpen,
    mdiGithub,
    mdiMemory,
    mdiMonitor,
    mdiOpenInNew,
    mdiPlayCircleOutline,
    mdiPuzzleOutline,
    mdiSchoolOutline,
  } from "@mdi/js";
  import Icon from "../../components/Icon.svelte";
  import { lessons, type Lesson } from "../../lessons/lessons";
  import projectStore from "../../stores/project.store";

  interface FeaturedProject extends Lesson {
    category: string;
    difficulty: "Easy" | "Medium" | "Hard";
  }

  const allProjects: FeaturedProject[] = lessons.flatMap((group) =>
    group.lessons.map((lesson) => ({
      ...lesson,
      category: group.title,
      difficulty: getDifficultyLabel(lesson.levelImage),
    }))
  );

  const featuredFiles = [
    "blink.xml",
    "traffic_lights.xml",
    "lcd_display_text.xml",
    "rgb_led_pushbutton.xml",
    "intruder_sensor.xml",
    "rainbow.xml",
  ];

  const featuredProjects: FeaturedProject[] = featuredFiles
    .map((file) => allProjects.find((project) => project.file === file))
    .filter((project): project is FeaturedProject => Boolean(project));

  const heroPreviews = featuredProjects.filter((project) =>
    ["blink.xml", "traffic_lights.xml", "rainbow.xml"].includes(project.file)
  );

  const supportedComponents = [
    "LEDs & RGB LEDs",
    "NeoPixel / FastLED Strips",
    "Push Buttons & Joysticks",
    "Ultrasonic Sensors",
    "Temperature & Soil Sensors",
    "Servos & Stepper Motors",
    "LCD & 4-Digit Displays",
    "LED Matrix",
    "IR Remote & Bluetooth",
    "RFID & Passive Buzzer",
  ];

  let activePreviewIndex = $state(0);
  let activePreview = $derived(heroPreviews[activePreviewIndex] ?? featuredProjects[0]);

  function getDifficultyLabel(levelImage: string): "Easy" | "Medium" | "Hard" {
    if (levelImage.includes("hard")) return "Hard";
    if (levelImage.includes("medium")) return "Medium";
    return "Easy";
  }

  async function openExampleProject(file: string) {
    projectStore.set({ project: null, projectId: null });
    localStorage.removeItem("reload_once_workspace");
    await goto(`/simulator?example_project=${encodeURIComponent(file)}`);
  }

  onMount(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("example_project")) {
      projectStore.set({ project: null, projectId: null });
      localStorage.removeItem("reload_once_workspace");
    }
    if (params.has("example_project") || params.has("projectid")) {
      goto(`/simulator${window.location.search}`, { replaceState: true });
    }
  });
</script>

<svelte:head>
  <title>ElectroBlocks — Visual Arduino Coding &amp; Virtual Circuit Simulator</title>
  <meta
    name="description"
    content="Build, simulate, and upload Arduino projects right in your browser with drag-and-drop blocks and a live virtual circuit."
  />
</svelte:head>

<main class="landing-main">
  <!-- Hero -->
  <section class="hero">
    <div class="hero-grid">
      <div class="hero-copy">
        <div class="eyebrow">
          <Icon path={mdiChip} size={16} />
          <span>Free &amp; Open-Source · Runs in Your Browser</span>
        </div>

        <h1>Build, simulate &amp; upload Arduino projects with blocks.</h1>

        <p class="hero-subtitle">
          Snap visual code blocks together, watch your virtual breadboard and components come alive
          step by step, inspect the generated C++ code, and upload straight to an Arduino over USB.
        </p>

        <div class="hero-actions">
          <a href="/simulator" class="btn-primary-hero">
            <Icon path={mdiPlayCircleOutline} size={20} />
            <span>Launch Simulator</span>
          </a>
          <a href="/demos" class="btn-secondary-hero">
            <Icon path={mdiFolderOpen} size={19} />
            <span>Browse Demo Projects</span>
          </a>
        </div>

        <ul class="hero-highlights">
          <li>
            <Icon path={mdiCheckCircleOutline} size={16} />
            <span>No install or account required</span>
          </li>
          <li>
            <Icon path={mdiCheckCircleOutline} size={16} />
            <span>Arduino Uno, Mega &amp; Nano</span>
          </li>
          <li>
            <Icon path={mdiCheckCircleOutline} size={16} />
            <span>Live step-by-step circuit playback</span>
          </li>
        </ul>
      </div>

      {#if activePreview}
        <div class="hero-showcase">
          <div class="showcase-header">
            <div class="window-dots" aria-hidden="true">
              <span></span><span></span><span></span>
            </div>
            <span class="showcase-title">Virtual Circuit Preview · {activePreview.title}</span>
          </div>

          <div class="showcase-stage">
            <img
              src={activePreview.image}
              alt={`${activePreview.title} virtual circuit animation`}
              class="showcase-gif"
            />
          </div>

          <div class="showcase-footer">
            <div class="preview-pills" role="tablist" aria-label="Switch preview project">
              {#each heroPreviews as preview, index}
                <button
                  type="button"
                  role="tab"
                  aria-selected={index === activePreviewIndex}
                  class={["preview-pill", { active: index === activePreviewIndex }]}
                  onclick={() => (activePreviewIndex = index)}
                >
                  {preview.title}
                </button>
              {/each}
            </div>

            <button
              type="button"
              class="try-preview-btn"
              onclick={() => openExampleProject(activePreview.file)}
            >
              <span>Try it</span>
              <Icon path={mdiArrowRight} size={16} />
            </button>
          </div>
        </div>
      {/if}
    </div>
  </section>

  <!-- How It Works -->
  <section class="section how-it-works">
    <div class="section-inner">
      <div class="section-heading">
        <span class="section-kicker">How It Works</span>
        <h2>From first block to working hardware in three steps</h2>
        <p>
          Designed for beginners, classrooms, and makers — learn electronics and programming logic
          without wrestling with syntax errors.
        </p>
      </div>

      <div class="steps-grid">
        <article class="step-card">
          <div class="step-icon indigo">
            <Icon path={mdiPuzzleOutline} size={26} />
          </div>
          <span class="step-number">Step 1</span>
          <h3>Snap Code Blocks</h3>
          <p>
            Build programs visually with Blockly. Combine setup blocks, loops, variables, functions,
            and sensor inputs in an intuitive drag-and-drop workspace.
          </p>
        </article>

        <article class="step-card">
          <div class="step-icon purple">
            <Icon path={mdiMonitor} size={26} />
          </div>
          <span class="step-number">Step 2</span>
          <h3>Simulate Live Circuits</h3>
          <p>
            Watch auto-wired breadboard circuits animate frame by frame. Scrub through every step,
            inspect component state, and debug before touching real wires.
          </p>
        </article>

        <article class="step-card">
          <div class="step-icon teal">
            <Icon path={mdiMemory} size={26} />
          </div>
          <span class="step-number">Step 3</span>
          <h3>Inspect C++ &amp; Upload</h3>
          <p>
            Switch to the <a href="/code" class="inline-link">Code view</a> to read the real Arduino
            C++ generated from your blocks, then upload directly over USB on the
            <a href="/arduino" class="inline-link">Upload page</a>.
          </p>
        </article>
      </div>
    </div>
  </section>

  <!-- Featured Projects -->
  <section class="section featured-projects">
    <div class="section-inner">
      <div class="section-row-header">
        <div>
          <span class="section-kicker">Interactive Examples</span>
          <h2>Jump right into a working circuit</h2>
        </div>
        <a href="/demos" class="view-all-link">
          <span>View all demo projects</span>
          <Icon path={mdiArrowRight} size={18} />
        </a>
      </div>

      <div class="projects-grid">
        {#each featuredProjects as project}
          <button
            type="button"
            class="project-card"
            onclick={() => openExampleProject(project.file)}
          >
            <div class="project-media">
              <img src={project.image} alt={project.title} loading="lazy" />
              <span class="category-chip">{project.category}</span>
            </div>
            <div class="project-body">
              <div class="project-meta">
                <h3>{project.title}</h3>
                <span class="difficulty-badge" data-level={project.difficulty.toLowerCase()}>
                  <img src={project.levelImage} alt="" aria-hidden="true" />
                  <span>{project.difficulty}</span>
                </span>
              </div>
              <span class="project-cta">
                <span>Open in Simulator</span>
                <Icon path={mdiArrowRight} size={15} />
              </span>
            </div>
          </button>
        {/each}
      </div>
    </div>
  </section>

  <!-- Supported Components -->
  <section class="section components-strip">
    <div class="section-inner">
      <div class="strip-card">
        <div class="strip-header">
          <span class="section-kicker">Built-In Virtual Hardware</span>
          <h2>Simulate real electronic components out of the box</h2>
        </div>
        <div class="component-tags">
          {#each supportedComponents as component}
            <span class="component-tag">{component}</span>
          {/each}
        </div>
      </div>
    </div>
  </section>

  <!-- Education & FOSSEE -->
  <section class="section community-section">
    <div class="section-inner">
      <div class="community-grid">
        <div class="community-copy">
          <div class="eyebrow subtle">
            <Icon path={mdiSchoolOutline} size={16} />
            <span>Built for Classrooms &amp; Open Education</span>
          </div>
          <h2>Supported by educators, contributors &amp; FOSSEE</h2>
          <p>
            Created by Noah Glaser and promoted in schools and coding clubs with the
            <strong>FOSSEE Project</strong> (National Mission on Education Through ICT, Ministry of
            Education, Government of India), ElectroBlocks lowers the barrier to learning embedded
            systems and programming.
          </p>
          <div class="community-actions">
            <a href="/about" class="btn-outline">
              <span>Read About ElectroBlocks</span>
              <Icon path={mdiArrowRight} size={17} />
            </a>
            <a
              href="https://github.com/ElectroBlocks/ElectroBlocks"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-outline"
            >
              <Icon path={mdiGithub} size={18} />
              <span>Contribute on GitHub</span>
              <Icon path={mdiOpenInNew} size={15} />
            </a>
          </div>
        </div>

        <div class="community-card">
          <a
            href="https://fossee.in/"
            target="_blank"
            rel="noopener noreferrer"
            class="partner-logo-wrap"
            aria-label="Visit FOSSEE website"
          >
            <img src="/fossee.png" alt="FOSSEE logo" class="partner-logo" />
          </a>
          <div class="community-points">
            <div class="community-point">
              <Icon path={mdiCodeBraces} size={20} />
              <div>
                <strong>100% Open Source (GPLv3)</strong>
                <p>Add custom boards, components, and libraries with open documentation.</p>
              </div>
            </div>
            <div class="community-point">
              <Icon path={mdiSchoolOutline} size={20} />
              <div>
                <strong>Classroom Ready</strong>
                <p>Zero software installation required — works across student laptops in the browser.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Bottom CTA -->
  <section class="section bottom-cta">
    <div class="section-inner">
      <div class="cta-banner">
        <div>
          <h2>Ready to build your first circuit?</h2>
          <p>Open the virtual simulator right now — no sign-up required.</p>
        </div>
        <div class="cta-banner-actions">
          <a href="/simulator" class="btn-banner-primary">
            <Icon path={mdiPlayCircleOutline} size={20} />
            <span>Start Building</span>
          </a>
          <a href="/demos" class="btn-banner-secondary">Explore Demos</a>
        </div>
      </div>
    </div>
  </section>
</main>

<style>
  .landing-main {
    width: 100%;
  }

  .hero {
    background: radial-gradient(circle at top right, rgba(80, 91, 218, 0.12), transparent 52%),
      radial-gradient(circle at bottom left, rgba(176, 99, 197, 0.1), transparent 48%),
      linear-gradient(180deg, #fafbff 0%, #ffffff 100%);
    border-bottom: 1px solid var(--eb-border);
  }

  .hero-grid {
    max-width: 1180px;
    margin: 0 auto;
    padding: 4.25rem 1.5rem 4.5rem;
    display: grid;
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
    gap: 3rem;
    align-items: center;
  }

  .eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.35rem 0.85rem;
    border-radius: 999px;
    background: var(--eb-indigo-soft);
    color: var(--eb-indigo);
    font-size: 0.82rem;
    font-weight: 700;
    margin-bottom: 1.2rem;
  }

  .eyebrow.subtle {
    background: #f3ecfa;
    color: var(--eb-purple);
  }

  .hero-copy h1 {
    font-size: clamp(2.15rem, 3.8vw, 3.15rem);
    font-weight: 800;
    line-height: 1.12;
    letter-spacing: -0.025em;
    color: var(--eb-ink);
    margin: 0 0 1.1rem;
  }

  .hero-subtitle {
    font-size: 1.05rem;
    line-height: 1.7;
    color: var(--eb-muted);
    margin: 0 0 1.85rem;
    max-width: 540px;
  }

  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.9rem;
    margin-bottom: 1.75rem;
  }

  .btn-primary-hero,
  .btn-secondary-hero {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.85rem 1.45rem;
    border-radius: 12px;
    font-size: 0.96rem;
    font-weight: 700;
    transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease,
      border-color 0.15s ease;
  }

  .btn-primary-hero {
    background: var(--eb-indigo);
    color: #ffffff;
    box-shadow: 0 8px 22px rgba(80, 91, 218, 0.28);
  }

  .btn-primary-hero:hover {
    background: var(--eb-indigo-dark);
    color: #ffffff;
    transform: translateY(-1px);
  }

  .btn-secondary-hero {
    background: #ffffff;
    color: var(--eb-ink);
    border: 1px solid var(--eb-border);
  }

  .btn-secondary-hero:hover {
    border-color: var(--eb-indigo);
    color: var(--eb-indigo);
    transform: translateY(-1px);
  }

  .hero-highlights {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.7rem 1.35rem;
  }

  .hero-highlights li {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.86rem;
    font-weight: 600;
    color: var(--eb-muted);
  }

  .hero-highlights li :global(svg) {
    color: var(--eb-indigo);
  }

  /* Hero Showcase Card */
  .hero-showcase {
    background: #ffffff;
    border: 1px solid var(--eb-border);
    border-radius: 20px;
    box-shadow: 0 20px 50px rgba(22, 25, 44, 0.1);
    overflow: hidden;
  }

  .showcase-header {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    padding: 0.85rem 1.15rem;
    background: #f5f7fc;
    border-bottom: 1px solid var(--eb-border);
  }

  .window-dots {
    display: inline-flex;
    gap: 0.35rem;
  }

  .window-dots span {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #d0d5e6;
  }

  .window-dots span:first-child {
    background: #f27474;
  }
  .window-dots span:nth-child(2) {
    background: #f5bf4f;
  }
  .window-dots span:last-child {
    background: #62c554;
  }

  .showcase-title {
    font-size: 0.82rem;
    font-weight: 700;
    color: var(--eb-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .showcase-stage {
    background: #d9e4ec;
    aspect-ratio: 16 / 10;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }

  .showcase-gif {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .showcase-footer {
    padding: 0.9rem 1.1rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: wrap;
    background: #ffffff;
    border-top: 1px solid var(--eb-border);
  }

  .preview-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .preview-pill {
    border: 1px solid var(--eb-border);
    background: var(--eb-surface-alt);
    color: var(--eb-muted);
    font-size: 0.8rem;
    font-weight: 600;
    padding: 0.35rem 0.75rem;
    border-radius: 999px;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .preview-pill:hover {
    border-color: var(--eb-indigo);
    color: var(--eb-indigo);
  }

  .preview-pill.active {
    background: var(--eb-indigo);
    border-color: var(--eb-indigo);
    color: #ffffff;
  }

  .try-preview-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    background: transparent;
    border: none;
    color: var(--eb-indigo);
    font-size: 0.86rem;
    font-weight: 700;
    cursor: pointer;
    padding: 0.35rem 0.5rem;
    border-radius: 8px;
  }

  .try-preview-btn:hover {
    background: var(--eb-indigo-soft);
  }

  /* Generic Sections */
  .section {
    padding: 4.5rem 0 0;
  }

  .section-inner {
    max-width: 1180px;
    margin: 0 auto;
    padding: 0 1.5rem;
  }

  .section-kicker {
    display: inline-block;
    font-size: 0.78rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--eb-indigo);
    margin-bottom: 0.45rem;
  }

  .section-heading {
    max-width: 640px;
    margin-bottom: 2.25rem;
  }

  .section-heading h2,
  .section-row-header h2,
  .strip-header h2,
  .community-copy h2 {
    font-size: clamp(1.6rem, 2.6vw, 2.15rem);
    font-weight: 800;
    line-height: 1.2;
    letter-spacing: -0.02em;
    color: var(--eb-ink);
    margin: 0 0 0.65rem;
  }

  .section-heading p {
    margin: 0;
    color: var(--eb-muted);
    line-height: 1.65;
  }

  /* Steps */
  .steps-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.5rem;
  }

  .step-card {
    background: var(--eb-surface);
    border: 1px solid var(--eb-border);
    border-radius: 16px;
    padding: 1.75rem;
    transition: transform 0.15s ease, box-shadow 0.15s ease;
  }

  .step-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 30px rgba(22, 25, 44, 0.06);
  }

  .step-icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 1.1rem;
  }

  .step-icon.indigo {
    background: var(--eb-indigo-soft);
    color: var(--eb-indigo);
  }

  .step-icon.purple {
    background: #f4eafb;
    color: var(--eb-purple);
  }

  .step-icon.teal {
    background: #e6f6f5;
    color: #0e7c7b;
  }

  .step-number {
    display: block;
    font-size: 0.78rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--eb-muted);
    margin-bottom: 0.35rem;
  }

  .step-card h3 {
    font-size: 1.15rem;
    font-weight: 700;
    margin: 0 0 0.6rem;
    color: var(--eb-ink);
  }

  .step-card p {
    margin: 0;
    font-size: 0.93rem;
    line-height: 1.65;
    color: var(--eb-muted);
  }

  .inline-link {
    color: var(--eb-indigo);
    font-weight: 700;
  }

  .inline-link:hover {
    text-decoration: underline;
  }

  /* Featured Projects */
  .section-row-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
    margin-bottom: 2rem;
  }

  .view-all-link {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.92rem;
    font-weight: 700;
    color: var(--eb-indigo);
  }

  .view-all-link:hover {
    text-decoration: underline;
  }

  .projects-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.5rem;
  }

  .project-card {
    display: flex;
    flex-direction: column;
    text-align: left;
    padding: 0;
    border: 1px solid var(--eb-border);
    border-radius: 16px;
    background: #ffffff;
    overflow: hidden;
    cursor: pointer;
    transition: transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease;
  }

  .project-card:hover {
    transform: translateY(-3px);
    border-color: #c5caf2;
    box-shadow: 0 14px 32px rgba(22, 25, 44, 0.08);
  }

  .project-media {
    position: relative;
    aspect-ratio: 16 / 10;
    width: 100%;
    background: #d9e4ec;
    overflow: hidden;
  }

  .project-media img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .category-chip {
    position: absolute;
    top: 0.75rem;
    left: 0.75rem;
    background: rgba(22, 25, 44, 0.78);
    color: #ffffff;
    font-size: 0.74rem;
    font-weight: 700;
    padding: 0.25rem 0.65rem;
    border-radius: 999px;
    backdrop-filter: blur(4px);
  }

  .project-body {
    padding: 1.15rem 1.25rem 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
    flex: 1;
    justify-content: space-between;
  }

  .project-meta {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .project-meta h3 {
    margin: 0;
    font-size: 1.02rem;
    font-weight: 700;
    color: var(--eb-ink);
  }

  .difficulty-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    flex-shrink: 0;
    font-size: 0.75rem;
    font-weight: 700;
    padding: 0.22rem 0.55rem;
    border-radius: 999px;
    background: var(--eb-surface-alt);
    color: var(--eb-muted);
    border: 1px solid var(--eb-border);
  }

  .difficulty-badge img {
    width: 14px;
    height: 14px;
    object-fit: contain;
  }

  .project-cta {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.86rem;
    font-weight: 700;
    color: var(--eb-indigo);
  }

  /* Components Strip */
  .strip-card {
    background: var(--eb-surface-alt);
    border: 1px solid var(--eb-border);
    border-radius: 20px;
    padding: 2.25rem;
  }

  .strip-header {
    margin-bottom: 1.35rem;
  }

  .component-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
  }

  .component-tag {
    background: #ffffff;
    border: 1px solid var(--eb-border);
    border-radius: 999px;
    padding: 0.45rem 0.95rem;
    font-size: 0.86rem;
    font-weight: 600;
    color: var(--eb-ink);
  }

  /* Community & FOSSEE */
  .community-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
    gap: 2.5rem;
    align-items: center;
  }

  .community-copy p {
    margin: 0 0 1.5rem;
    color: var(--eb-muted);
    line-height: 1.7;
    font-size: 0.98rem;
  }

  .community-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.85rem;
  }

  .btn-outline {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.68rem 1.15rem;
    border-radius: 10px;
    border: 1px solid var(--eb-border);
    background: #ffffff;
    color: var(--eb-ink);
    font-size: 0.9rem;
    font-weight: 700;
    transition: border-color 0.15s ease, color 0.15s ease;
  }

  .btn-outline:hover {
    border-color: var(--eb-indigo);
    color: var(--eb-indigo);
  }

  .community-card {
    background: var(--eb-surface-alt);
    border: 1px solid var(--eb-border);
    border-radius: 20px;
    padding: 2rem;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .partner-logo-wrap {
    display: inline-flex;
    align-items: center;
    padding: 0.85rem 1.25rem;
    background: #ffffff;
    border: 1px solid var(--eb-border);
    border-radius: 12px;
    width: fit-content;
  }

  .partner-logo {
    height: 44px;
    width: auto;
    display: block;
  }

  .community-points {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .community-point {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    color: var(--eb-indigo);
  }

  .community-point strong {
    display: block;
    color: var(--eb-ink);
    font-size: 0.94rem;
    margin-bottom: 0.15rem;
  }

  .community-point p {
    margin: 0;
    color: var(--eb-muted);
    font-size: 0.88rem;
    line-height: 1.5;
  }

  /* Bottom CTA Banner */
  .cta-banner {
    background: linear-gradient(135deg, #505bda 0%, #7c52c9 100%);
    color: #ffffff;
    border-radius: 22px;
    padding: 2.5rem 2.75rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.5rem;
    flex-wrap: wrap;
    box-shadow: 0 18px 40px rgba(80, 91, 218, 0.24);
  }

  .cta-banner h2 {
    margin: 0 0 0.35rem;
    font-size: clamp(1.45rem, 2.4vw, 1.95rem);
    font-weight: 800;
    color: #ffffff;
  }

  .cta-banner p {
    margin: 0;
    color: rgba(255, 255, 255, 0.88);
    font-size: 0.98rem;
  }

  .cta-banner-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.8rem;
  }

  .btn-banner-primary,
  .btn-banner-secondary {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.45rem;
    padding: 0.8rem 1.35rem;
    border-radius: 12px;
    font-size: 0.94rem;
    font-weight: 700;
    transition: transform 0.15s ease, background 0.15s ease;
  }

  .btn-banner-primary {
    background: #ffffff;
    color: var(--eb-indigo);
  }

  .btn-banner-primary:hover {
    background: #f4f6ff;
    color: var(--eb-indigo-dark);
    transform: translateY(-1px);
  }

  .btn-banner-secondary {
    background: rgba(255, 255, 255, 0.14);
    color: #ffffff;
    border: 1px solid rgba(255, 255, 255, 0.35);
  }

  .btn-banner-secondary:hover {
    background: rgba(255, 255, 255, 0.22);
    color: #ffffff;
    transform: translateY(-1px);
  }

  @media (max-width: 960px) {
    .hero-grid,
    .community-grid {
      grid-template-columns: 1fr;
    }

    .steps-grid,
    .projects-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 640px) {
    .hero-grid {
      padding: 2.75rem 1.25rem 3rem;
    }

    .steps-grid,
    .projects-grid {
      grid-template-columns: 1fr;
    }

    .cta-banner {
      padding: 2rem 1.5rem;
    }
  }
</style>

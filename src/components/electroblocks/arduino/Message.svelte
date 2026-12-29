<script lang="ts">
  import { onDestroy, onMount, tick } from "svelte";
  import {
    mdiChevronDoubleDown,
    mdiChip,
    mdiDeleteOutline,
    mdiEjectOutline,
    mdiLaptop,
    mdiLoading,
    mdiSend,
    mdiUpload,
    mdiUsbPort,
  } from "@mdi/js";
  import Icon from "../../Icon.svelte";
  import codeStore from "../../../stores/code.store";
  import arduinoStore, {
    PortState,
    portStateStoreSub,
    usbMessageStore,
    type ArduinoMessage,
  } from "../../../stores/arduino.store";
  import frameStore from "../../../stores/frame.store";
  import { onErrorMessage, onSuccess } from "../../../help/alerts";
  import settings from "../../../stores/settings.store";
  import { MicroControllerType } from "../../../core/microcontroller/microcontroller";

  const navigatorSerialNotAvailableMessage =
    "To connect or upload code over USB, please use Chrome, Edge, or Brave (Chromium 89 or higher).";

  const INTERNAL_DEBUG_MARKERS = [
    "**(|)",
    "DEBUG_BLOCK_",
    "stop_debug",
    "continue_debug",
    "START_DEBUG",
    "C_D_B_C_D",
  ];

  let autoScroll = $state(true);
  let messages = $state<ArduinoMessage[]>([]);
  let messageToSend = $state("");
  let messagesEl = $state<HTMLElement | null>(null);

  let boardType = $derived($settings.boardType);
  let boardLabel = $derived(
    boardType === MicroControllerType.ARDUINO_MEGA ? "Arduino Mega" : "Arduino Uno"
  );
  let portState = $derived($portStateStoreSub);
  let isConnected = $derived(portState === PortState.OPEN);
  let isBusy = $derived(
    portState === PortState.CONNECTING || portState === PortState.UPLOADING
  );

  let statusMeta = $derived.by(() => {
    if (portState === PortState.OPEN) {
      return { label: "Connected", tone: "connected" };
    }
    if (portState === PortState.CONNECTING) {
      return { label: "Connecting...", tone: "busy" };
    }
    if (portState === PortState.UPLOADING) {
      return { label: "Uploading...", tone: "uploading" };
    }
    return { label: "Disconnected", tone: "idle" };
  });

  let unsubMessages: (() => void) | null = null;

  onMount(() => {
    unsubMessages = usbMessageStore.subscribe((newMessage) => {
      if (!newMessage) return;

      if (newMessage.message.includes("C_D_B_C_D")) {
        arduinoStore.sendMessage("START_DEBUG");
      }

      if (INTERNAL_DEBUG_MARKERS.some((marker) => newMessage.message.includes(marker))) {
        return;
      }

      messages = [...messages, newMessage];
    });
  });

  onDestroy(() => {
    unsubMessages?.();
  });

  $effect(() => {
    const count = messages.length;
    if (autoScroll && messagesEl && count > 0) {
      tick().then(() => {
        if (messagesEl) {
          messagesEl.scrollTop = messagesEl.scrollHeight;
        }
      });
    }
  });

  async function connectOrDisconnectArduino() {
    if (!("serial" in navigator)) {
      onErrorMessage(navigatorSerialNotAvailableMessage, {});
      return;
    }

    try {
      if (portState === PortState.CLOSE) {
        await arduinoStore.connect();
      } else if (portState === PortState.OPEN) {
        await arduinoStore.disconnect();
      }
    } catch (error) {
      onErrorMessage("Unable to change USB connection. Please check your cable and try again.", error);
    }
  }

  function sendMessage(event?: SubmitEvent) {
    event?.preventDefault();
    if (!isConnected || messageToSend.length === 0) {
      return;
    }

    try {
      arduinoStore.sendMessage(messageToSend);
      messageToSend = "";
    } catch (error) {
      onErrorMessage("Failed to send message to Arduino.", error);
    }
  }

  async function uploadCode() {
    if (!("serial" in navigator)) {
      onErrorMessage(navigatorSerialNotAvailableMessage, {});
      return;
    }

    if (isBusy || $frameStore.error) return;

    try {
      await arduinoStore.uploadCode(boardType, $codeStore.cLang, $codeStore.imports);
      onSuccess("Code uploaded to your Arduino!");
    } catch (error) {
      onErrorMessage(
        "Unable to upload code. Make sure your Arduino is connected and the right board is selected in Settings.",
        error
      );
    }
  }

  function clearMessages() {
    messages = [];
  }

  function toggleAutoScroll() {
    autoScroll = !autoScroll;
  }
</script>

<div class="serial-shell">
  <header class="serial-toolbar">
    <div class="status-cluster">
      <span class={["status-pill", statusMeta.tone]}>
        <span class="status-dot" aria-hidden="true"></span>
        <span>{statusMeta.label}</span>
      </span>
      <span class="board-chip">{boardLabel}</span>
    </div>

    <div class="toolbar-actions">
      <button
        type="button"
        class={["tool-btn", isConnected ? "disconnect" : "connect"]}
        disabled={isBusy}
        title={isConnected ? "Disconnect from Arduino" : "Connect to Arduino over USB"}
        onclick={connectOrDisconnectArduino}
      >
        <Icon
          path={isBusy ? mdiLoading : isConnected ? mdiEjectOutline : mdiUsbPort}
          size={16}
          spinning={isBusy}
        />
        <span>{isConnected ? "Disconnect" : "Connect"}</span>
      </button>

      <button
        type="button"
        class="tool-btn upload"
        disabled={isBusy || $frameStore.error}
        title={$frameStore.error
          ? "Fix block warnings before uploading"
          : "Compile and upload code to Arduino"}
        onclick={uploadCode}
      >
        <Icon
          path={portState === PortState.UPLOADING ? mdiLoading : mdiUpload}
          size={16}
          spinning={portState === PortState.UPLOADING}
        />
        <span>{portState === PortState.UPLOADING ? "Uploading..." : "Upload"}</span>
      </button>

      <button
        type="button"
        class={["icon-tool-btn", { active: autoScroll }]}
        title={autoScroll ? "Auto-scroll enabled" : "Auto-scroll disabled"}
        aria-label="Toggle auto-scroll"
        aria-pressed={autoScroll}
        onclick={toggleAutoScroll}
      >
        <Icon path={mdiChevronDoubleDown} size={17} />
      </button>

      <button
        type="button"
        class="icon-tool-btn"
        title="Clear serial log"
        aria-label="Clear serial log"
        disabled={messages.length === 0}
        onclick={clearMessages}
      >
        <Icon path={mdiDeleteOutline} size={17} />
      </button>
    </div>
  </header>

  <section bind:this={messagesEl} class="messages-log" aria-label="Serial monitor output">
    {#if messages.length === 0}
      <div class="empty-log">
        <div class="empty-icon">
          <Icon path={mdiUsbPort} size={24} />
        </div>
        <strong>Serial Monitor Ready</strong>
        <p>
          Connect your {boardLabel} over USB in Chrome, Edge, or Brave to send and receive live
          serial messages, or click <strong>Upload</strong> to flash your blocks.
        </p>
      </div>
    {:else}
      {#each messages as mes (mes.id)}
        <article class={["message-row", mes.type === "Computer" ? "computer" : "arduino"]}>
          <span class="sender-badge" title={mes.type}>
            <Icon path={mes.type === "Computer" ? mdiLaptop : mdiChip} size={15} />
          </span>
          <div class="message-body">
            <span class="message-text">{mes.message}</span>
            <span class="message-time">{mes.time}</span>
          </div>
        </article>
      {/each}
    {/if}
  </section>

  <form class="send-bar" onsubmit={sendMessage}>
    <input
      type="text"
      bind:value={messageToSend}
      disabled={!isConnected}
      placeholder={isConnected
        ? "Type a serial message to send to Arduino..."
        : "Connect an Arduino over USB to send messages"}
      aria-label="Serial message to send"
    />
    <button
      type="submit"
      class="send-btn"
      disabled={!isConnected || messageToSend.length === 0}
      title="Send message"
      aria-label="Send message"
    >
      <Icon path={mdiSend} size={16} />
      <span>Send</span>
    </button>
  </form>
</div>

<style>
  .serial-shell {
    height: 100%;
    width: 100%;
    display: flex;
    flex-direction: column;
    background: #ffffff;
    overflow: hidden;
    box-sizing: border-box;
  }

  .serial-shell :global(button) {
    float: none;
    margin-left: 0;
  }

  .serial-shell :global(button:active) {
    transform: none;
  }

  .serial-shell :global(svg) {
    cursor: inherit;
  }

  .serial-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.65rem;
    flex-wrap: wrap;
    padding: 0.6rem 0.9rem;
    background: #fafbff;
    border-bottom: 1px solid #e3e6f0;
    flex-shrink: 0;
  }

  .status-cluster {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    flex-wrap: wrap;
  }

  .status-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.22rem 0.6rem;
    border-radius: 999px;
    font-size: 0.75rem;
    font-weight: 700;
  }

  .status-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: currentColor;
  }

  .status-pill.idle {
    background: #f1f3fa;
    color: #525975;
  }

  .status-pill.connected {
    background: #ecfdf5;
    color: #15803d;
  }

  .status-pill.busy {
    background: #fffbeb;
    color: #b45309;
  }

  .status-pill.uploading {
    background: #eef0ff;
    color: #505bda;
  }

  .board-chip {
    padding: 0.2rem 0.55rem;
    border-radius: 7px;
    background: #ffffff;
    border: 1px solid #e3e6f0;
    color: #3a405a;
    font-size: 0.74rem;
    font-weight: 700;
  }

  .toolbar-actions {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    flex-wrap: wrap;
  }

  .tool-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    height: 32px;
    padding: 0 0.72rem;
    border-radius: 9px;
    border: 1px solid transparent;
    font-size: 0.8rem;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
    transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
  }

  .tool-btn.connect {
    background: #ffffff;
    border-color: #d5daf0;
    color: #272d47;
  }

  .tool-btn.connect:hover:not(:disabled) {
    border-color: #505bda;
    color: #505bda;
    background: #f5f6ff;
  }

  .tool-btn.disconnect {
    background: #fef2f2;
    border-color: #fecaca;
    color: #b91c1c;
  }

  .tool-btn.disconnect:hover:not(:disabled) {
    background: #fee2e2;
  }

  .tool-btn.upload {
    background: #505bda;
    color: #ffffff;
  }

  .tool-btn.upload:hover:not(:disabled) {
    background: #3e47bd;
  }

  .tool-btn:disabled {
    opacity: 0.52;
    cursor: not-allowed;
  }

  .icon-tool-btn {
    width: 32px;
    height: 32px;
    border-radius: 9px;
    border: 1px solid #dfe3f2;
    background: #ffffff;
    color: #525975;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
  }

  .icon-tool-btn:hover:not(:disabled) {
    background: #f2f4fc;
    color: #16192c;
  }

  .icon-tool-btn.active {
    background: #eef0ff;
    border-color: #c5caf2;
    color: #505bda;
  }

  .icon-tool-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .messages-log {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 0.9rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    background: #f8f9fd;
  }

  .empty-log {
    margin: auto;
    max-width: 340px;
    text-align: center;
    padding: 1.25rem 1rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.45rem;
  }

  .empty-icon {
    width: 44px;
    height: 44px;
    border-radius: 12px;
    background: #eef0ff;
    color: #505bda;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 0.2rem;
  }

  .empty-log strong {
    font-size: 0.94rem;
    font-weight: 800;
    color: #16192c;
  }

  .empty-log p {
    margin: 0;
    font-size: 0.82rem;
    line-height: 1.5;
    color: #646b88;
  }

  .message-row {
    display: flex;
    align-items: flex-start;
    gap: 0.6rem;
    padding: 0.55rem 0.75rem;
    border-radius: 10px;
    background: #ffffff;
    border: 1px solid #e6e9f4;
  }

  .message-row.computer {
    background: #f5f6ff;
    border-color: #dbe0fa;
  }

  .sender-badge {
    width: 26px;
    height: 26px;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background: #eef0ff;
    color: #505bda;
  }

  .message-row.arduino .sender-badge {
    background: #e6f6f5;
    color: #0e7c7b;
  }

  .message-body {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.65rem;
    flex-wrap: wrap;
  }

  .message-text {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.85rem;
    color: #16192c;
    word-break: break-word;
  }

  .message-time {
    font-size: 0.72rem;
    color: #828aa6;
    white-space: nowrap;
  }

  .send-bar {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.6rem 0.9rem;
    background: #ffffff;
    border-top: 1px solid #e3e6f0;
    flex-shrink: 0;
  }

  .send-bar input {
    flex: 1;
    min-width: 0;
    height: 36px;
    padding: 0 0.75rem;
    border-radius: 9px;
    border: 1px solid #d5daf0;
    background: #ffffff;
    font-family: inherit;
    font-size: 0.86rem;
    color: #16192c;
    box-sizing: border-box;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }

  .send-bar input:focus {
    outline: none;
    border-color: #505bda;
    box-shadow: 0 0 0 3px rgba(80, 91, 218, 0.14);
  }

  .send-bar input:disabled {
    background: #f5f6fa;
    color: #7c849f;
    cursor: not-allowed;
  }

  .send-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    height: 36px;
    padding: 0 0.9rem;
    border-radius: 9px;
    border: none;
    background: #505bda;
    color: #ffffff;
    font-size: 0.82rem;
    font-weight: 700;
    cursor: pointer;
    flex-shrink: 0;
    transition: background 0.14s ease;
  }

  .send-btn:hover:not(:disabled) {
    background: #3e47bd;
  }

  .send-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>

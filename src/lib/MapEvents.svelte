<script lang="ts">
  import { onDestroy } from 'svelte';
  import { getMapContext } from './context.svelte.js';
  import * as maplibregl from 'maplibre-gl';
  import type { MapEventType, MapLayerEventType } from 'maplibre-gl';
  import type { MapMoveEvent } from './types.js';

  interface Props {
    /** Limit the event handlers to a certain layer. */
    layer?: string | undefined;

    onclick?: (e: maplibregl.MapMouseEvent) => void;
    ondblclick?: (e: maplibregl.MapMouseEvent) => void;
    oncontextmenu?: (e: maplibregl.MapMouseEvent) => void;
    onmousemove?: (e: MapMoveEvent) => void;
    onmovestart?: (e: MapMoveEvent) => void;
    onmove?: (e: MapMoveEvent) => void;
    onmoveend?: (e: MapMoveEvent) => void;
    /** Fired when a "drag to pan" interaction starts. */
    ondragstart?: (e: maplibregl.MapMovementEvent) => void;
    /** Fired repeatedly during a "drag to pan" interaction. */
    ondrag?: (e: maplibregl.MapMovementEvent) => void;
    /** Fired when a "drag to pan" interaction ends. */
    ondragend?: (e: maplibregl.MapMovementEvent) => void;
    onzoomstart?: (e: maplibregl.MapMovementEvent) => void;
    onzoom?: (e: maplibregl.MapMovementEvent) => void;
    onzoomend?: (e: maplibregl.MapMovementEvent) => void;
    onpitchstart?: (e: maplibregl.MapMovementEvent) => void;
    onpitch?: (e: maplibregl.MapMovementEvent) => void;
    onpitchend?: (e: maplibregl.MapMovementEvent) => void;
    /** Fired when a "drag to rotate" interaction starts. */
    onrotatestart?: (e: maplibregl.MapMovementEvent) => void;
    /** Fired repeatedly during a "drag to rotate" interaction. */
    onrotate?: (e: maplibregl.MapMovementEvent) => void;
    /** Fired when a "drag to rotate" interaction ends. */
    onrotateend?: (e: maplibregl.MapMovementEvent) => void;
    onwheel?: (e: maplibregl.MapWheelEvent) => void;
    ondata?: (e: maplibregl.MapSourceDataEvent | maplibregl.MapStyleDataEvent) => void;
    onstyledata?: (e: maplibregl.MapStyleDataEvent) => void;
    onidle?: (e: maplibregl.MapLibreEvent) => void;
  }

  let { layer = undefined, ...eventCbs }: Props = $props();

  const { map } = $derived(getMapContext());

  type EventName = keyof typeof eventCbs extends `on${infer T}` ? T : never;

  function getHandler(event: EventName) {
    // @ts-expect-error Typing
    return eventCbs['on' + event];
  }

  function sendEvent(e: maplibregl.Event) {
    getHandler(e.type as EventName)?.(e);
  }

  const layerEvents: Array<keyof MapLayerEventType> = [
    'click',
    'dblclick',
    'mousedown',
    'mouseup',
    'mousemove',
    'mouseenter',
    'mouseleave',
    'contextmenu',
    'mouseover',
    'mouseout',
  ];

  const mapEvents: Array<keyof MapEventType> = [
    'click',
    'dblclick',
    'contextmenu',
    'mousemove',
    'movestart',
    'move',
    'moveend',
    'dragstart',
    'drag',
    'dragend',
    'zoomstart',
    'zoom',
    'zoomend',
    'pitchstart',
    'pitch',
    'pitchend',
    'rotatestart',
    'rotate',
    'rotateend',
    'wheel',
    'data',
    'styledata',
    'idle',
  ];

  $effect(() => {
    if (map) {
      if (layer) {
        for (const eventName of layerEvents) {
          if (getHandler(eventName as EventName)) {
            map.on(eventName, layer, sendEvent);
          }
        }
      } else {
        for (const eventName of mapEvents) {
          if (getHandler(eventName as EventName)) {
            map.on(eventName, sendEvent);
          }
        }
      }
    }
  });

  onDestroy(() => {
    if (map) {
      if (layer) {
        for (const eventName of layerEvents) {
          if (getHandler(eventName as EventName)) {
            map.off(eventName, layer, sendEvent);
          }
        }
      } else {
        for (const eventName of mapEvents) {
          if (getHandler(eventName as EventName)) {
            map.off(eventName, sendEvent);
          }
        }
      }
    }
  });
</script>

<!-- @component
Listen to events on the map from inside a `MapLibre` component. Each `on*` prop adds a listener for the event with the same name.

Set `layer` to listen only to mouse events on that layer, such as `click`, `mousemove`, or `contextmenu`. This component does not render anything.
-->

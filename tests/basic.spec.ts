import { test, expect } from '@playwright/test';
import { getMapContainer, getMapCanvas } from './util';

test.describe('Basic', async () => {
  test('render basic map', async ({ page }) => {
    await page.goto('/examples/basic');
    const mapContainer = getMapContainer(page);
    await expect(mapContainer).toBeVisible();
    const mapCanvas = getMapCanvas(page);
    await expect(mapCanvas).toBeVisible();
  });

  test('drag events fire when the map is dragged', async ({ page }) => {
    await page.goto('/examples/basic');
    const mapCanvas = getMapCanvas(page);
    await expect(mapCanvas).toBeVisible();
    const status = page.getByTestId('map-status');
    const liveView = page.getByTestId('live-view');
    await expect(status).toHaveText('Idle');

    const box = (await mapCanvas.boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 50, y + 50, { steps: 5 });
    await page.mouse.move(x + 100, y + 100, { steps: 5 });
    await expect(status).toHaveText('Dragging the map');
    await expect(liveView).toContainText('Center:');

    await page.mouse.up();
    await expect(status).toHaveText('Idle');
  });

  test('move events show the live zoom level', async ({ page }) => {
    await page.goto('/examples/basic');
    const mapCanvas = getMapCanvas(page);
    await expect(mapCanvas).toBeVisible();
    const liveView = page.getByTestId('live-view');
    await expect(liveView).toContainText('Zoom:');
    const zoomText = async () => (await liveView.textContent())!.match(/Zoom: ([\d.]+)/)![1];
    const initialZoom = Number(await zoomText());

    const box = (await mapCanvas.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.wheel(0, -500);
    await expect.poll(async () => Number(await zoomText())).toBeGreaterThan(initialZoom);
    await expect(page.getByTestId('map-status')).toHaveText('Idle');
  });
});

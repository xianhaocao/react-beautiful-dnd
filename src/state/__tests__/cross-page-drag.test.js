// @flow
import { crossPageDragManager } from '../cross-page-drag';

describe('crossPageDragManager', () => {
  let originalPostMessage;
  let postMessageCalls = [];

  beforeEach(() => {
    // 保存原始的postMessage
    originalPostMessage = window.postMessage;
    // 重写postMessage以捕获调用
    window.postMessage = (message, targetOrigin) => {
      postMessageCalls.push({ message, targetOrigin });
    };
    // 清空调用记录
    postMessageCalls = [];
  });

  afterEach(() => {
    // 恢复原始的postMessage
    window.postMessage = originalPostMessage;
  });

  describe('broadcastDragStarted', () => {
    it('should broadcast drag started message when phase is DRAGGING', () => {
      const mockState = {
        phase: 'DRAGGING',
        critical: {
          draggable: { id: 'draggable-1' },
          droppable: { id: 'droppable-1' },
        },
        current: {
          client: { selection: { x: 10, y: 20 } },
        },
        dimensions: {
          droppables: {
            'droppable-1': { descriptor: { id: 'droppable-1' } },
            'droppable-2': { descriptor: { id: 'droppable-2' } },
          },
        },
        impact: {},
        viewport: {},
      };

      crossPageDragManager.broadcastDragStarted(mockState);

      expect(postMessageCalls.length).toBe(1);
      expect(postMessageCalls[0].message).toEqual({
        type: 'CROSS_PAGE_DRAG',
        action: 'DRAG_STARTED',
        payload: {
          phase: 'DRAGGING',
          critical: {
            draggable: { id: 'draggable-1' },
            droppable: { id: 'droppable-1' },
          },
          current: {
            client: { selection: { x: 10, y: 20 } },
          },
          droppables: ['droppable-1', 'droppable-2'],
          impact: {},
          viewport: {},
        },
      });
    });

    it('should not broadcast drag started message when phase is not DRAGGING', () => {
      const mockState = {
        phase: 'IDLE',
        critical: {
          draggable: { id: 'draggable-1' },
          droppable: { id: 'droppable-1' },
        },
        current: {
          client: { selection: { x: 10, y: 20 } },
        },
        dimensions: {
          droppables: {
            'droppable-1': { descriptor: { id: 'droppable-1' } },
          },
        },
        impact: {},
        viewport: {},
      };

      crossPageDragManager.broadcastDragStarted(mockState);

      expect(postMessageCalls.length).toBe(0);
    });
  });

  describe('broadcastDragMoved', () => {
    it('should broadcast drag moved message when phase is DRAGGING', () => {
      const mockState = {
        phase: 'DRAGGING',
        critical: {
          draggable: { id: 'draggable-1' },
          droppable: { id: 'droppable-1' },
        },
        current: {
          client: { selection: { x: 30, y: 40 } },
        },
        dimensions: {
          droppables: {
            'droppable-1': { descriptor: { id: 'droppable-1' } },
          },
        },
        impact: {},
        viewport: {},
      };

      crossPageDragManager.broadcastDragMoved(mockState);

      expect(postMessageCalls.length).toBe(1);
      expect(postMessageCalls[0].message).toEqual({
        type: 'CROSS_PAGE_DRAG',
        action: 'DRAG_MOVED',
        payload: {
          phase: 'DRAGGING',
          critical: {
            draggable: { id: 'draggable-1' },
            droppable: { id: 'droppable-1' },
          },
          current: {
            client: { selection: { x: 30, y: 40 } },
          },
          droppables: ['droppable-1'],
          impact: {},
          viewport: {},
        },
      });
    });

    it('should not broadcast drag moved message when phase is not DRAGGING', () => {
      const mockState = {
        phase: 'IDLE',
        critical: {
          draggable: { id: 'draggable-1' },
          droppable: { id: 'droppable-1' },
        },
        current: {
          client: { selection: { x: 30, y: 40 } },
        },
        dimensions: {
          droppables: {
            'droppable-1': { descriptor: { id: 'droppable-1' } },
          },
        },
        impact: {},
        viewport: {},
      };

      crossPageDragManager.broadcastDragMoved(mockState);

      expect(postMessageCalls.length).toBe(0);
    });
  });

  describe('broadcastDragEnded', () => {
    it('should broadcast drag ended message with payload', () => {
      const mockPayload = { completed: true, destination: { droppableId: 'droppable-1', index: 0 } };

      crossPageDragManager.broadcastDragEnded(mockPayload);

      expect(postMessageCalls.length).toBe(1);
      expect(postMessageCalls[0].message).toEqual({
        type: 'CROSS_PAGE_DRAG',
        action: 'DRAG_ENDED',
        payload: mockPayload,
      });
    });
  });
});
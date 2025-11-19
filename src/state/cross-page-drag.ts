// @flow
// 跨页面拖拽状态管理器
import type { State } from '../types';

// 定义跨页面拖拽消息类型
type CrossPageDragMessage = {
  type: 'CROSS_PAGE_DRAG',
  action: string,
  payload: any,
};

// 单例实例存储在类外部
let _instance: ?CrossPageDragManager = null;

class CrossPageDragManager {
  _messageHandler = null;
  _targetOrigin = '*';

  constructor() {
    if (_instance) {
      return _instance;
    }
    this._init();
    _instance = this;
  }

  _init() {
    this._messageHandler = (event: MessageEvent) => {
      // 只处理来自同一源的消息
      if (event.origin !== window.origin) {
        return;
      }

      const data: any = event.data;
      if (!data || data.type !== 'CROSS_PAGE_DRAG') {
        return;
      }

      // 类型断言确保数据结构正确
      const dragMessage: CrossPageDragMessage = ((data: any): CrossPageDragMessage);

      // 广播本地事件
      const customEvent = new CustomEvent(`cross-page-drag:${dragMessage.action}`, {
        detail: dragMessage.payload,
      });
      window.dispatchEvent(customEvent);
    };

    window.addEventListener('message', this._messageHandler);
  }

  // 广播拖拽开始
  broadcastDragStarted(state: State) {
    if (state.phase !== 'DRAGGING') return;
    const dragData = this._extractDragData(state);
    this._sendMessage('DRAG_STARTED', dragData);
  }

  // 广播拖拽移动
  broadcastDragMoved(state: State) {
    if (state.phase !== 'DRAGGING') return;
    const dragData = this._extractDragData(state);
    this._sendMessage('DRAG_MOVED', dragData);
  }

  // 广播拖拽结束
  broadcastDragEnded(payload: any) {
    this._sendMessage('DRAG_ENDED', payload);
  }

  // 发送消息到其他页面
  _sendMessage(action: string, payload: any) {
    const message: CrossPageDragMessage = {
      type: 'CROSS_PAGE_DRAG',
      action,
      payload,
    };

    // 发送消息到所有打开的窗口/标签页
    for (let i = 0; i < window.frames.length; i++) {
      try {
        window.frames[i].postMessage(message, this._targetOrigin);
      } catch (e) {
        // 忽略跨域错误
      }
    }

    // 发送消息到当前窗口
    window.postMessage(message, this._targetOrigin);
  }

  // 从拖拽状态中提取需要共享的数据
  _extractDragData(state: State) {
    if (state.phase !== 'DRAGGING') return {};

    // 只提取必要的信息，避免发送过多数据
    return {
      phase: state.phase,
      critical: {
        draggable: {
          id: state.critical.draggable.id,
        },
        droppable: {
          id: state.critical.droppable.id,
        },
      },
      current: {
        client: {
          selection: state.current.client.selection,
        },
      },
      // 简化droppables数据，只发送id
      droppables: ((Object.keys(state.dimensions.droppables): any): Array<string>),
      impact: state.impact,
      viewport: state.viewport,
    };
  }

  // 清理资源
  dispose() {
    window.removeEventListener('message', this._messageHandler);
  }
}

// 导出单例实例
export const crossPageDragManager = new CrossPageDragManager();
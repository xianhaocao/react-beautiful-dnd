// @flow
import { subtract } from '../../position';
import whatIsDraggedOver from '../../droppable/what-is-dragged-over';
import getClientBorderBoxCenter from '../../get-center-from-impact/get-client-border-box-center';

export default ({ impact, draggable, dimensions, viewport, afterCritical }) => {
  const { draggables, droppables } = dimensions;
  const droppableId = whatIsDraggedOver(impact);
  const destination = droppableId ? droppables[droppableId] : null;
  const home = droppables[draggable.descriptor.droppableId];


  // 自动排列功能：寻找最近的布局位置
  const currentPosition = draggable.client.borderBox.center;
  let nearestPosition = currentPosition;
  let minDistance = Infinity;

  // 遍历所有可拖拽元素，找到最近的位置
  Object.keys(draggables).forEach((draggableId) => {
    const otherDraggable = draggables[draggableId];
    if (otherDraggable.descriptor.id === draggable.descriptor.id) {
      return; // 跳过自己
    }
    const destinationDroppableId = destination ? destination.descriptor.id : null;
    if (otherDraggable.descriptor.droppableId !== destinationDroppableId && otherDraggable.descriptor.droppableId !== home.descriptor.id) {
      return; // 只考虑同一droppable中的元素
    }

    const otherPosition = otherDraggable.client.borderBox.center;
    const distance = Math.sqrt(
      Math.pow(otherPosition.x - currentPosition.x, 2) + Math.pow(otherPosition.y - currentPosition.y, 2)
    );

    if (distance < minDistance) {
      minDistance = distance;
      nearestPosition = otherPosition;
    }
  });

  // 如果找到最近位置，就使用它；否则使用原来的计算方式
  let newClientCenter;
  if (minDistance !== Infinity) {
    newClientCenter = nearestPosition;
  } else {
    newClientCenter = getClientBorderBoxCenter({
      impact,
      draggable,
      draggables,
      // if there is no destination, then we will be dropping back into the home
      afterCritical,
      droppable: destination || home,
      viewport,
    });
  }

  return subtract(newClientCenter, draggable.client.borderBox.center);
};

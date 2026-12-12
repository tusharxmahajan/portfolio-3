// The work in the grid, four to a row, in this order; a short last row starts at the left
// and is filled out with empty squares. Each needs a title (read out, not shown). For now
// the tiles are empty cards: give one an image, with its alt text, to fill it (cropped to a
// square, from the centre); href is optional and makes the tile a link. An item with a
// group of four, in place of a title, is four small cards in one tile's place, two by two,
// each like a tile.
export const WORK = [
  { id: 'spend-trend', title: 'Spend trend card' },
  { id: 'spend-breakdown', title: 'Spend breakdown' },
  {
    id: 'approvals',
    group: [
      { id: 'approval-rules', title: 'Approval rules' },
      { id: 'approval-flow', title: 'Approval flow' },
      { id: 'approval-request', title: 'Approval request' },
      { id: 'approval-timeline', title: 'Approval timeline' },
    ],
  },
  { id: 'spend-approval', title: 'Mobile spend approval' },
]

// The work in the grid, four to a row, in this order; a short last row starts at the left
// and is filled out with empty squares. Placeholder images for now: replace freely.
//   A tile: a title and an image with its alt text (cropped to a square, from the centre);
//   href is optional and makes the tile a link.
//   A folder (kind: 'folder'): a label for its tab and up to six items, each a title and an
//   image with its alt text, shown on its pages (portrait, about 4:5, cropped from the centre).
import approvalFlows1 from '../../assets/work/approval-flows-1.svg'
import approvalFlows2 from '../../assets/work/approval-flows-2.svg'
import approvalFlows3 from '../../assets/work/approval-flows-3.svg'
import ledger1 from '../../assets/work/ledger-1.svg'
import ledger2 from '../../assets/work/ledger-2.svg'
import ledger3 from '../../assets/work/ledger-3.svg'
import spendConsole1 from '../../assets/work/spend-console-1.svg'
import spendConsole3 from '../../assets/work/spend-console-3.svg'

export const WORK = [
  {
    id: 'ledger',
    kind: 'folder',
    label: 'Ledger',
    items: [
      { title: 'Ledger entry', image: ledger3, alt: 'Ledger entry form' },
      { title: 'Spend breakdown', image: ledger1, alt: 'Spend breakdown by category' },
      {
        title: 'Ledger table',
        image: ledger2,
        alt: 'Ledger table with a row selected and a bulk action bar',
      },
    ],
  },
  {
    id: 'approval-flows',
    kind: 'folder',
    label: 'Approval flows',
    items: [
      {
        title: 'Mobile approval',
        image: approvalFlows2,
        alt: 'Mobile approval screen with a confirmation',
      },
      {
        title: 'Approval rules',
        image: approvalFlows3,
        alt: 'Approval rule settings with timeline',
      },
      {
        title: 'Approval flow',
        image: approvalFlows1,
        alt: 'Approval flow builder with branching steps',
      },
    ],
  },
  {
    id: 'spend-trend',
    title: 'Spend trend card',
    image: spendConsole3,
    alt: 'Spend trend card',
  },
  {
    id: 'spend-approval',
    title: 'Mobile spend approval',
    image: spendConsole1,
    alt: 'Mobile spend approval screen',
  },
]

import type { Annotation } from "../types";

const repository = "https://github.com/stafawashere/dms";
const fileUrl = (path: string) => `${repository}/blob/main/${path}`;

export interface Portal {
   id: "admin" | "reseller";
   role: "ADMIN" | "RESELLER";
   name: string;
   audience: string;
   pages: string[];
   sees: string;
}

export interface TransactionStep {
   index: string;
   label: string;
   detail: string;
   insideTransaction: boolean;
   code: string;
}

export interface Decision {
   title: string;
   detail: string;
   source: { file: string; href: string };
}

export const distributionCaseStudy = {
   kicker: "Case study · Full-stack",
   title: "Stock that can't drift from its history",
   lede: "A web app for a distributor and the resellers who sell its stock. The distributor runs the catalog, inventory and sales. Each reseller logs into a portal that only ever shows their own stock and sales.",
   problem:
      "A distributor supplies several resellers and needs to know what each one holds. Every change to a reseller's count has to leave a record of how it happened, and each reseller should see only their own stock and sales.",
   liveUrl: "https://dms.mahfujmustafa.dev",
   liveNote:
      "The live deploy is behind a login with no demo account. The screenshots on this page show it with seeded sample data.",
   screenshotNote: "The screenshot shows the admin dashboard filled with seeded sample data.",
   repository,
};

export const portals: Portal[] = [
   {
      id: "admin",
      role: "ADMIN",
      name: "Distributor portal",
      audience: "The distributor",
      pages: ["Dashboard", "Products", "Categories", "Inventory", "Resellers", "Sales", "Reports"],
      sees: "Every product, every reseller's stock, every sale, and revenue and profit from approved sales.",
   },
   {
      id: "reseller",
      role: "RESELLER",
      name: "Reseller portal",
      audience: "Each reseller",
      pages: ["Dashboard", "Inventory", "Products", "Sales history", "New sale"],
      sees: "Only their own stock, their own sales, their approved revenue and what is still pending.",
   },
];

export const accessControl = [
   {
      layer: "Middleware",
      rule: "Reads the session token and sends each role to its own half of the app. A reseller who types /admin lands back on their dashboard.",
      source: { file: "src/middleware.ts", href: fileUrl("src/middleware.ts") },
   },
   {
      layer: "API routes",
      rule: "Every route checks the session again. Admin routes reject other roles with 403.",
      source: { file: "src/lib/api-helpers.ts", href: fileUrl("src/lib/api-helpers.ts") },
   },
   {
      layer: "Queries",
      rule: "Reseller endpoints always filter by the logged-in user's id, so a reseller can't ask for someone else's numbers.",
      source: {
         file: "src/app/api/reseller/sales/route.ts",
         href: fileUrl("src/app/api/reseller/sales/route.ts"),
      },
   },
   {
      layer: "Account switching",
      rule: "The distributor can switch into a reseller's account to see what they see, then switch back. Only an admin can start it.",
      source: {
         file: "src/app/api/auth/impersonate/route.ts",
         href: fileUrl("src/app/api/auth/impersonate/route.ts"),
      },
   },
];

export const inventoryTransaction = {
   title: "Moving stock",
   summary:
      "When the distributor sends units out, pulls them back or corrects a count, the stock movement record and the inventory row are written in one database transaction. Either both land or neither does, so the history and the counts can't drift apart.",
   source: {
      file: "src/lib/services/inventory.service.ts",
      lines: "20-64",
      href: fileUrl("src/lib/services/inventory.service.ts#L20-L64"),
   },
   steps: [
      {
         index: "01",
         label: "Validate the request",
         detail: "Product and reseller are required and the quantity must be positive.",
         insideTransaction: false,
         code: 'if (quantity <= 0) throw new ServiceError("Quantity must be positive", 400);',
      },
      {
         index: "02",
         label: "Refuse an OUT that would go below zero",
         detail: "For OUT, reads the reseller's current count and stops if there isn't enough.",
         insideTransaction: false,
         code: 'if (available < quantity) throw new ServiceError("Insufficient stock for this transfer", 400);',
      },
      {
         index: "03",
         label: "Begin the transaction",
         detail:
            "An interactive Prisma transaction, so both writes share one database transaction.",
         insideTransaction: true,
         code: "await prisma.$transaction(async (tx) => {",
      },
      {
         index: "04",
         label: "Write the movement record",
         detail:
            "Type (IN, OUT or ADJUSTMENT), quantity, note, the reseller affected and who did it.",
         insideTransaction: true,
         code: "tx.stockMovement.create({ data: { productId, userId, quantity, type, note, performedById } })",
      },
      {
         index: "05",
         label: "Update the stock count",
         detail:
            "ADJUSTMENT sets the count. IN adds and OUT subtracts. The row is created if it doesn't exist yet.",
         insideTransaction: true,
         code: "tx.inventory.upsert({ where: { userId_productId: { userId, productId } }, ... })",
      },
      {
         index: "06",
         label: "Commit",
         detail:
            "The callback returns both rows and Prisma commits. An error in either write rolls both back.",
         insideTransaction: true,
         code: "return [movement, inventory]; })",
      },
   ] satisfies TransactionStep[],
   orderNote:
      "In the code the movement record is written before the stock count. Inside one transaction the order doesn't change the result, because neither write is visible until both commit.",
   knownLimit: {
      title: "Known limit",
      text: "The stock check in step 02 runs before the transaction opens. If two transfers out of the same reseller's stock arrive at the same moment, both can read the old count, both pass, and together take the count below zero. Logging a sale has the same gap. Moving the check inside the transaction, or making the update conditional so it only subtracts while the count is still high enough, would close it. The code in the repository does neither.",
   },
};

export const saleTransactions = [
   {
      action: "Log a sale",
      steps: ["Create the sale as PENDING", "Take the units out of the reseller's stock"],
      note: "Both writes go in one batch transaction. The stock check runs just before it, so two sales at the same moment could both pass it, the same known limit as transfers.",
      source: {
         file: "src/lib/services/sales.service.ts",
         lines: "5-44",
         href: fileUrl("src/lib/services/sales.service.ts#L5-L44"),
      },
   },
   {
      action: "Delete a sale",
      steps: ["Delete the sale", "Put the units back into the reseller's stock"],
      note: "One batch transaction.",
      source: {
         file: "src/lib/services/sales.service.ts",
         lines: "46-59",
         href: fileUrl("src/lib/services/sales.service.ts#L46-L59"),
      },
   },
];

export const approvalFlow = {
   states: ["PENDING", "APPROVED"] as const,
   steps: [
      "A reseller logs a sale. The units leave their stock right away and the sale waits as PENDING.",
      "The distributor approves it. Approving an already approved sale is refused.",
      "Only APPROVED sales count toward revenue, profit and the reports.",
      "Deleting a sale puts its units back.",
   ],
   source: {
      file: "src/lib/services/sales.service.ts",
      href: fileUrl("src/lib/services/sales.service.ts#L85-L101"),
   },
};

export const bulkPricing = {
   summary:
      "Every product has a base cost and sell price, and can also have bulk tiers. A tier is an exact quantity with its own total price, like 10 units for one price and 50 for another.",
   rules: [
      "When a sale's quantity matches a tier exactly, the unit price is that tier's total divided by the quantity.",
      "Any other quantity uses the product's base sell price.",
      "A sale can switch to a custom per-unit price or a flat total for the whole order.",
      "The product form shows what each tier works out to per unit.",
   ],
   modes: ["auto", "custom-per-unit", "flat-total"] as const,
   history:
      "Tiers started as quantity ranges. Two migrations removed the maximum and renamed the minimum, leaving one exact quantity per tier, unique per product.",
   source: { file: "src/lib/pricing.ts", href: fileUrl("src/lib/pricing.ts") },
};

export const decisions: Decision[] = [
   {
      title: "Business logic in services",
      detail:
         "API routes check who is asking and call into src/lib/services, where the rules live.",
      source: { file: "src/lib/services/", href: `${repository}/tree/main/src/lib/services` },
   },
   {
      title: "Stock tracked per reseller",
      detail: "One inventory row per reseller and product, enforced by a unique key on the pair.",
      source: { file: "prisma/schema.prisma", href: fileUrl("prisma/schema.prisma") },
   },
   {
      title: "Money as decimals",
      detail: "Cost and sell prices are Decimal columns, not floats.",
      source: { file: "prisma/schema.prisma", href: fileUrl("prisma/schema.prisma") },
   },
   {
      title: "Deletes that clean up in one go",
      detail:
         "Deleting a product or reseller removes its sales, movements and stock in a single transaction.",
      source: {
         file: "src/lib/services/product.service.ts",
         href: fileUrl("src/lib/services/product.service.ts"),
      },
   },
   {
      title: "Enums instead of strings",
      detail:
         "Roles, movement types and sale states come from Prisma enums, so a typo fails at compile time.",
      source: { file: "prisma/schema.prisma", href: fileUrl("prisma/schema.prisma") },
   },
   {
      title: "Low stock at 10 units or fewer",
      detail:
         "The dashboard lists anything with 1 to 10 units left so the distributor can restock.",
      source: {
         file: "src/lib/services/dashboard.service.ts",
         href: fileUrl("src/lib/services/dashboard.service.ts"),
      },
   },
];

const movementsRegion = { x: 0.56, y: 0.617, width: 0.43, height: 0.367 };
const movementsPhoneRegion = { x: 0.757, y: 0.652, width: 0.239, height: 0.21 };

export const screenshotAnnotations: Annotation[] = [
   {
      id: "nav",
      label: "Admin portal",
      shows: "The ADMIN badge and the distributor's sections. A reseller is redirected away from every one of these routes.",
      region: { x: 0, y: 0, width: 0.11, height: 0.3 },
   },
   {
      id: "totals",
      label: "Totals",
      shows: "Revenue and profit count approved sales only. Product and reseller counts sit beside them.",
      region: { x: 0.12, y: 0.137, width: 0.87, height: 0.105 },
      phoneRegion: { x: 0.12, y: 0.137, width: 0.215, height: 0.105 },
   },
   {
      id: "low-stock",
      label: "Low stock",
      shows: "Every reseller and product pair with 10 units or fewer left.",
      region: { x: 0.12, y: 0.258, width: 0.87, height: 0.094 },
      phoneRegion: { x: 0.12, y: 0.258, width: 0.22, height: 0.094 },
   },
   {
      id: "leaders",
      label: "Top products and resellers",
      shows: "Ranked by approved revenue.",
      region: { x: 0.12, y: 0.378, width: 0.87, height: 0.211 },
      badgeAt: 0.3,
      phoneRegion: { x: 0.12, y: 0.378, width: 0.22, height: 0.211 },
   },
   {
      id: "recent-sales",
      label: "Recent sales",
      shows: "Approved sales from the last seven days, with reseller, total and date.",
      region: { x: 0.12, y: 0.617, width: 0.43, height: 0.211 },
      phoneRegion: { x: 0.12, y: 0.617, width: 0.22, height: 0.211 },
   },
   {
      id: "movements",
      label: "Stock movements",
      shows: "Each IN and OUT row here was written in the same transaction as its stock change.",
      region: movementsRegion,
      phoneRegion: movementsPhoneRegion,
   },
];

// Column slices, marks and connector rows for the opening crops, in source pixels. The crops
// come from dms docs/screenshots/dashboard.png and resellers.png at 2560px wide.
export interface PlateMark {
   top: number;
   height: number;
   left?: number;
   width?: number;
}

export interface SlicedPlate {
   slices: [number, number][];
   visibleHeight: number;
   phoneHeight?: number;
   marks: PlateMark[];
   linkAt: number;
}

export const compositionPlates: Record<
   "topResellers" | "movementRows" | "resellerStock",
   SlicedPlate
> = {
   topResellers: {
      slices: [
         [0, 240],
         [1000, 1115],
      ],
      visibleHeight: 300,
      marks: [{ top: 134, height: 40 }],
      linkAt: 154,
   },
   movementRows: {
      slices: [
         [0, 290],
         [505, 680],
         [885, 1115],
      ],
      visibleHeight: 295,
      marks: [{ top: 88, height: 80 }],
      linkAt: 128,
   },
   resellerStock: {
      slices: [
         [0, 290],
         [655, 744],
      ],
      visibleHeight: 540,
      phoneHeight: 377,
      marks: [{ top: 15, height: 32, left: 12, width: 162 }],
      linkAt: 31,
   },
};

// A made-up transfer that shows the transaction at each stage. None of these numbers come from the app.
export const illustrativeTransfer = {
   label: "Illustrative numbers",
   note: "A made-up transfer, not data from the app: 6 units OUT of a reseller who holds 30.",
   type: "OUT",
   before: 30,
   quantity: 6,
   after: 24,
   states: [
      {
         id: "initial",
         label: "Initial",
         text: "The reseller's count reads 30. No movement record exists for this transfer yet.",
      },
      {
         id: "progress",
         label: "In progress",
         text: "Inside the open transaction the OUT movement of 6 is written and the count becomes 24. Neither write is visible until both commit.",
      },
      {
         id: "committed",
         label: "Committed",
         text: "Prisma commits. The movement record and the count of 24 appear together.",
      },
      {
         id: "rolled-back",
         label: "If a write fails",
         text: "Both writes are rolled back. The count stays at 30 and no movement record is kept, so the count and its history still agree.",
      },
   ],
} as const;

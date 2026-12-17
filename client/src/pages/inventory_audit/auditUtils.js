export const toAuditRecord = (count) => {
  const variance = (count.items || []).reduce(
    (total, item) =>
      item.countedQuantity == null
        ? total
        : total + Number(item.countedQuantity) - Number(item.expectedQuantity),
    0,
  );

  return {
    _id: count._id,
    id: count.referenceNo,
    type: count.type,
    warehouse: count.warehouse?.name || "Unknown warehouse",
    date: count.countDate
      ? new Date(count.countDate).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "—",
    dateValue: count.countDate ? new Date(count.countDate).toISOString().slice(0, 10) : "",
    auditedBy: count.assignedTo || "Unassigned",
    status: count.status,
    discrepancy: variance,
    products: count.items?.length || 0,
    countedProducts: (count.items || []).filter(
      (item) => item.countedQuantity != null,
    ).length,
  };
};

export const getAuditError = (error) =>
  error.response?.data?.message || error.message || "Unable to load audit data.";

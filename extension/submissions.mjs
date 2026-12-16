// No automatic retry: after the durable marker is written, every failure is
// treated as an uncertain submission until a separate read-only reconciliation.
export async function submitOnce({ payload, verifyAccount, checkCurrent, readMarker, writeMarker, preflight, send, reconcile }) {
  checkCurrent();
  await verifyAccount();
  checkCurrent();
  if (await readMarker()) throw new Error('此作业存在提交记录，请先核验提交结果，不要重复提交。');
  await preflight();
  await verifyAccount();
  checkCurrent();
  await writeMarker({ status: 'uncertain', at: Date.now() });
  checkCurrent();
  await verifyAccount();
  checkCurrent();
  let sendError;
  try { await send(payload); }
  catch (error) { sendError = error; }
  // Even HTTP/business errors can follow a committed write. Only reads follow.
  try {
    await verifyAccount();
    checkCurrent();
    const result = await reconcile(payload);
    await verifyAccount();
    checkCurrent();
    if (result.confirmed) {
      await writeMarker({ status: 'verified', at: Date.now() });
      return result;
    }
  } catch (error) {
    throw new Error(`提交结果未确认：${error.message} 请稍后使用“核验提交结果”，不要重复提交。`);
  }
  throw new Error(`提交结果未确认${sendError ? `：${sendError.message}` : '：学校尚未返回匹配的已提交记录'}。请稍后核验，不会自动重试。`);
}

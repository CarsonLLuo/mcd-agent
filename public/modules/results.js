export function renderActionText(action, data) {
  if (!data || !data.structured) {
    return data?.text || '操作完成。';
  }

  const content = data.structured.data;

  if (action === 'available-coupons' && Array.isArray(content)) {
    const available = content.filter((x) => x.label && String(x.label).includes('可')).length;
    return `当前可领券共 ${content.length} 张，其中“可领取”约 ${available} 张。`;
  }

  if (action === 'query-my-coupons' && content) {
    return `卡包中共 ${content.totalCount || 0} 张券，当前展示第 ${content.currentPage || 1} 页。`;
  }

  if (action === 'auto-bind-coupons' && content) {
    return `一键领券完成：成功 ${content.successCount || 0} 张，失败 ${content.failedCount || 0} 张。`;
  }

  if (action === 'campaign-calendar' && content) {
    return `活动日历已更新，包含 ${Array.isArray(content.dailyList) ? content.dailyList.length : 0} 个日期节点。`;
  }

  return data.text || '操作完成。';
}

export function renderStructuredResult(resultBox, action, structured) {
  if (!structured) {
    resultBox.classList.add('empty');
    resultBox.textContent = '未返回结构化数据。';
    return;
  }

  const data = structured.data;
  const html = [];

  if (action === 'available-coupons' && Array.isArray(data)) {
    data.slice(0, 20).forEach((item) => {
      html.push(cardHtml(item.couponName || '未命名优惠券', [`状态：${item.label || item.couponStatus || '-'}`]));
    });
  } else if (action === 'query-my-coupons' && data && Array.isArray(data.coupons)) {
    data.coupons.slice(0, 20).forEach((item) => {
      const tags = Array.isArray(item.tags) ? item.tags.map((t) => t.label).filter(Boolean).join(' / ') : '';
      html.push(cardHtml(item.title || '未命名券', [`券码：${item.code || '-'}`, `时间：${item.datetimeText || '-'}`, tags ? `标签：${tags}` : '']));
    });
  } else if (action === 'auto-bind-coupons' && data) {
    const successCoupons = Array.isArray(data.successCoupons) ? data.successCoupons : [];
    html.push(cardHtml('领取结果', [`总计：${data.totalCount || 0}`, `成功：${data.successCount || 0}`, `失败：${data.failedCount || 0}`]));
    successCoupons.slice(0, 12).forEach((item) => {
      html.push(cardHtml(item.couponName || '已领取优惠券', [`couponId：${item.couponId || '-'}`, `couponCode：${item.couponCode || '-'}`]));
    });
  } else if (action === 'campaign-calendar' && data && Array.isArray(data.dailyList)) {
    data.dailyList.slice(0, 15).forEach((day) => {
      const eventNames = Array.isArray(day.events)
        ? day.events.slice(0, 3).map((event) => event.activityTitle || event.activitySubTitle || `类型 ${event.eventType}`).join(' / ')
        : '无活动';
      html.push(cardHtml(`${day.date || '-'} ${day.today ? '(今天)' : ''}`, [eventNames]));
    });
  } else {
    html.push(cardHtml('返回结果', [JSON.stringify(structured).slice(0, 800)]));
  }

  if (html.length === 0) {
    resultBox.classList.add('empty');
    resultBox.textContent = '本次没有可展示的项目。';
    return;
  }

  resultBox.classList.remove('empty');
  resultBox.innerHTML = html.join('');
}

function cardHtml(title, lines) {
  const safeTitle = escapeHtml(title);
  const rows = lines
    .filter(Boolean)
    .map((line) => `<div class="meta">${escapeHtml(line)}</div>`)
    .join('');
  return `<article class="card"><h3>${safeTitle}</h3>${rows}</article>`;
}

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

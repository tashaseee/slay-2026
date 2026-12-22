# Настройка Google Таблицы (отдельный лист на каждую номинацию + Итоги)

Эта версия скрипта автоматически создаёт:
- **`Итоги`** — живая сводка по всем номинациям (кто лидирует и сколько голосов у каждого участника).
- **`Все голоса`** — общий журнал всех голосов по времени.
- **Отдельный лист для каждой номинации** (`01 Жлан года`, `02 Глоу ап года`, …, `10 Завоз года`) с колонками: `Дата и время | Имя голосующего | Ник (IG/TG) | За кого проголосовал | ID устройства`.

---

## Шаг 1. Обнови код в Google Apps Script

1. Открой свою Google Таблицу → **Расширения → Apps Script**.
2. Полностью замени старый код на этот:

```javascript
const SUMMARY_SHEET = "Итоги";
const ALL_SHEET = "Все голоса";

const HEADER_BG = "#231710";
const HEADER_FG = "#f4d6b4";

function doGet() {
  return jsonResponse({
    ok: true,
    status: "SLAY AWARDS 2026 voting API is running",
  });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const data = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const tz = ss.getSpreadsheetTimeZone() || "Asia/Almaty";
    const nowText = Utilities.formatDate(new Date(), tz, "dd.MM.yyyy HH:mm:ss");

    const voterName = String(data.voterName || "").trim();
    const voterHandle = String(data.voterHandle || "").trim();
    const nominationId = String(data.nominationId || "").trim();
    const nominationNumber = String(data.nominationNumber || "").trim();
    const nominationTitle = String(data.nominationTitle || "").trim();
    const nomineeId = String(data.nomineeId || "").trim();
    const nomineeName = String(data.nomineeName || "").trim();
    const deviceId = String(data.deviceId || "").trim();

    if (!voterName || !nominationId || !nominationTitle || !nomineeName) {
      return jsonResponse({
        ok: false,
        error: "Не заполнены обязательные поля голоса",
      });
    }

    // 1. Общий лист "Все голоса"
    const allSheet = getOrCreateSheet(ss, ALL_SHEET, [
      "Дата и время",
      "Номинация",
      "Имя голосующего",
      "Ник (IG/TG)",
      "За кого проголосовал",
      "ID номинации",
      "ID кандидата",
      "ID устройства",
    ]);

    // Проверка на повторный голос (по устройству ИЛИ имени в этой же номинации)
    const allValues = allSheet.getDataRange().getValues();
    for (let i = 1; i < allValues.length; i++) {
      const rowNomId = String(allValues[i][5] || "").trim();
      const rowName = String(allValues[i][2] || "").trim().toLowerCase();
      const rowDevice = String(allValues[i][7] || "").trim();

      if (
        rowNomId === nominationId &&
        ((deviceId && rowDevice === deviceId) || rowName === voterName.toLowerCase())
      ) {
        return jsonResponse({
          ok: false,
          code: "DUPLICATE_VOTE",
          error: "Вы уже голосовали в этой номинации",
        });
      }
    }

    // Запись в "Все голоса"
    allSheet.appendRow([
      nowText,
      nominationNumber ? `${nominationNumber} ${nominationTitle}` : nominationTitle,
      voterName,
      voterHandle,
      nomineeName,
      nominationId,
      nomineeId,
      deviceId,
    ]);

    // 2. Отдельный лист для конкретной номинации
    const tabTitle = sanitizeTabName(
      nominationNumber ? `${nominationNumber} ${nominationTitle}` : nominationTitle
    );
    const nomSheet = getOrCreateSheet(ss, tabTitle, [
      "Дата и время",
      "Имя голосующего",
      "Ник (IG/TG)",
      "За кого проголосовал",
      "ID устройства",
    ]);

    nomSheet.appendRow([
      nowText,
      voterName,
      voterHandle,
      nomineeName,
      deviceId,
    ]);

    // 3. Авто-обновление листа "Итоги"
    rebuildSummary(ss, allSheet);

    return jsonResponse({ ok: true, sheet: tabTitle });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function getOrCreateSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange
      .setBackground(HEADER_BG)
      .setFontColor(HEADER_FG)
      .setFontWeight("bold");
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, headers.length);
  }
  return sheet;
}

function sanitizeTabName(name) {
  return String(name)
    .replace(/[:\\/?*\[\]]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 95);
}

function rebuildSummary(ss, allSheet) {
  let summary = ss.getSheetByName(SUMMARY_SHEET);
  if (!summary) {
    summary = ss.insertSheet(SUMMARY_SHEET, 0);
  } else {
    summary.clear();
  }

  const values = allSheet.getDataRange().getValues();
  // группируем: nominationLabel -> nomineeName -> count
  const byNom = {};
  for (let i = 1; i < values.length; i++) {
    const nomLabel = String(values[i][1] || "").trim();
    const nominee = String(values[i][4] || "").trim();
    if (!nomLabel || !nominee) continue;
    if (!byNom[nomLabel]) byNom[nomLabel] = {};
    byNom[nomLabel][nominee] = (byNom[nomLabel][nominee] || 0) + 1;
  }

  const rows = [["Номинация", "Кандидат", "Голосов", "Лидер"]];
  const nomNames = Object.keys(byNom).sort();

  for (const nom of nomNames) {
    const entries = Object.entries(byNom[nom]).sort((a, b) => b[1] - a[1]);
    const topCount = entries[0][1];
    for (let i = 0; i < entries.length; i++) {
      const [candidate, count] = entries[i];
      rows.push([
        i === 0 ? nom : "",
        candidate,
        count,
        count === topCount ? "Лидер" : "",
      ]);
    }
    rows.push(["", "", "", ""]);
  }

  summary.getRange(1, 1, rows.length, 4).setValues(rows);
  summary
    .getRange(1, 1, 1, 4)
    .setBackground(HEADER_BG)
    .setFontColor(HEADER_FG)
    .setFontWeight("bold");
  summary.setFrozenRows(1);
  summary.autoResizeColumns(1, 4);
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
```

3. Нажми **Сохранить** (`Cmd + S`).

---

## Шаг 2. Переразверни Web App (ВАЖНО!)

В Google Apps Script изменение кода **НЕ применяется**, пока не обновишь развёртывание:

1. Нажми **Начать развёртывание → Управление развёртываниями** (Deploy → Manage deployments).
2. Нажми значок карандаша (**Редактировать**) рядом с текущим развёртыванием.
3. В поле **Версия** выбери **Новая версия** (New version).
4. Проверь **обязательно**:
   - **Выполнять как:** `Я` (Me)
   - **У кого есть доступ:** **`Все`** (Anyone) — *иначе Google блокирует запросы от сайта!*
5. Нажми **Развернуть**. (Ссылка `/exec` останется **та же самая**!)

---

## Шаг 3. Быстрая проверка за 5 секунд

Открой свою ссылку `https://script.google.com/macros/s/.../exec` прямо в браузере:
- Если видишь `{"ok":true,"status":"SLAY AWARDS 2026 voting API is running"}` — всё настроено правильно!
- Если открывается окно входа в Google или ошибка доступа — в шаге 2 не выбрано **«Все» (Anyone)**.

> [!TIP]
> После первого голоса внизу Google Таблицы появятся **новые вкладки**: `Итоги`, `Все голоса` и отдельный лист для каждой номинации (первый пустой `Лист1` можно потом просто удалить).

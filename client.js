window.__ModuleLoader__.load({
  id: 'dsh-approval-notes',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const SEQ = /^第\s*\d+\s*次$/;
    const THEME = {
      border: 'var(--dsw-alias-border-l1, #2b2f36)',
      muted: 'var(--dsw-alias-label-caption, #8e939c)',
      accent: 'var(--dsw-alias-state-business-primary, #5b8cff)',
      chipBg: 'rgba(91, 140, 255, 0.14)',
      surface: 'rgba(255, 255, 255, 0.025)',
    };

    // Mount order stands in for document order: the note mounted last is the
    // newest one, so it stays open while every earlier note folds to one line.
    let seq = 0;
    const listeners = new Set();
    function announce(id) {
      for (const listener of listeners) listener(id);
    }

    // Numbering mode. 'conversation' (default) numbers the notes currently
    // rendered, so each conversation starts at 1 and switching conversations
    // renumbers naturally; 'none' drops the number entirely.
    const MODE_KEY = 'dsh-approval-notes:mode';
    let mode = (function readMode() {
      try {
        return window.localStorage.getItem(MODE_KEY) === 'none' ? 'none' : 'conversation';
      } catch (error) {
        return 'conversation';
      }
    })();
    const modeListeners = new Set();
    function setMode(next) {
      mode = next;
      try { window.localStorage.setItem(MODE_KEY, next); } catch (error) {}
      for (const listener of modeListeners) listener(next);
    }

    // Live register of the notes on screen, in mount (document) order.
    const mounted = [];
    function renumber() {
      mounted.forEach((entry, index) => entry.set(index + 1));
    }

    /** Split the fence body into a title and labelled rows. */
    function parse(code) {
      const title = { seq: '', action: '' };
      const rows = [];
      for (const raw of String(code).split('\n')) {
        const line = raw.trim();
        if (line === '') continue;
        const bar = line.indexOf('|');
        if (bar > 0) {
          const key = line.slice(0, bar).trim();
          const value = line.slice(bar + 1).trim();
          if (SEQ.test(key) && title.action === '') {
            title.seq = key;
            title.action = value;
            continue;
          }
          if (value !== '') rows.push({ key, value });
          continue;
        }
        const labelled = line.match(/^[-*]?\s*\*\*(.+?)\*\*\s*[：:]\s*(.*)$/);
        if (labelled) {
          rows.push({ key: labelled[1].trim(), value: labelled[2].trim() });
          continue;
        }
        if (title.action === '') title.action = line;
      }
      return { title, rows };
    }

    const chip = {
      background: THEME.chipBg,
      color: THEME.accent,
      fontSize: '0.82em',
      fontWeight: 600,
      letterSpacing: '.06em',
      padding: '1px 7px',
      borderRadius: '5px',
      whiteSpace: 'nowrap',
    };

    // Three fixed zones shared by the header and every body row, so the chip,
    // the dashes, the sequence and the labels line up by construction.
    const CELL_GUTTER = {
      display: 'flex', alignItems: 'baseline', minWidth: 0,
      color: THEME.muted, whiteSpace: 'nowrap', paddingRight: '6px',
    };
    const CELL_LABEL = {
      color: THEME.muted, whiteSpace: 'nowrap', minWidth: 0,
      overflow: 'hidden', textOverflow: 'ellipsis',
    };
    const CELL_VALUE = { minWidth: 0, paddingLeft: '10px' };

    function ApprovalNote(props) {
      const [id] = React.useState(() => {
        seq += 1;
        return seq;
      });
      const [open, setOpen] = React.useState(true);
      const [currentMode, setCurrentMode] = React.useState(mode);
      const [position, setPosition] = React.useState(0);
      const touched = React.useRef(false);
      const parsed = React.useMemo(() => {
        const result = parse(props.code);
        // Older notes label the action row instead of using a bare title line;
        // promote it so the header never ends up empty.
        if (result.title.action === '' && result.rows.length > 0
          && /^(做什么事|做什么|动作|本次操作)$/.test(result.rows[0].key)) {
          result.title.action = result.rows.shift().value;
        }
        return result;
      }, [props.code]);

      React.useEffect(() => {
        const entry = { set: setPosition };
        mounted.push(entry);
        renumber();
        return () => {
          const index = mounted.indexOf(entry);
          if (index >= 0) mounted.splice(index, 1);
          renumber();
        };
      }, []);

      React.useEffect(() => {
        const listener = (nextId) => {
          if (!touched.current) setOpen(nextId === id);
        };
        listeners.add(listener);
        announce(id);
        return () => {
          listeners.delete(listener);
        };
      }, [id]);

      React.useEffect(() => {
        const listener = (next) => setCurrentMode(next);
        modeListeners.add(listener);
        return () => {
          modeListeners.delete(listener);
        };
      }, []);

      // Incomplete bodies would parse as noise; keep the plain code block until settled.
      if (props.streaming) return props.children;
      const { title, rows } = parsed;
      if (rows.length === 0 && title.action === '') return props.children;

      const toggle = () => {
        touched.current = true;
        setOpen((value) => !value);
      };
      const onKeyDown = (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        toggle();
      };

      const bodyCells = open
        ? rows.flatMap((row, index) => [
          h('span', { key: 'g' + index, style: CELL_GUTTER }, h('span', {
            style: {
              flex: '1', minWidth: 0, overflow: 'hidden', whiteSpace: 'nowrap',
              opacity: 0.22, letterSpacing: '0',
            },
          }, '\u2014'.repeat(60))),
          h('span', { key: 'k' + index, style: CELL_LABEL }, row.key),
          h('span', { key: 'v' + index, style: CELL_VALUE }, row.value),
        ])
        : [];

      const seqLabel = title.seq !== ''
        ? title.seq.replace(/\s+/g, '')
        : (currentMode === 'none' ? '' : '第' + position + '次');

      return h('div', {
        role: 'button',
        tabIndex: 0,
        'aria-expanded': open,
        onClick: toggle,
        onKeyDown,
        style: {
          display: 'flex',
          alignItems: 'flex-start',
          gap: '8px',
          border: '1px solid ' + THEME.border,
          borderLeft: '3px solid ' + THEME.accent,
          borderRadius: '10px',
          background: THEME.surface,
          padding: open ? '13px 16px 14px' : '8px 13px',
          margin: '12px 0',
          fontSize: '1em',
          lineHeight: 1.65,
          cursor: 'pointer',
          outline: 'none',
        },
      },
      h('span', {
        style: {
          flex: 'none', width: '10px', color: THEME.muted, fontSize: '0.7em',
          marginTop: '0.45em', transition: 'transform .15s ease',
          transform: open ? 'rotate(90deg)' : 'none',
        },
        'aria-hidden': true,
      }, '\u25B8'),
      h('div', {
        style: {
          flex: '1',
          minWidth: 0,
          display: 'grid',
          gridTemplateColumns: '3em 4em 1fr',
          rowGap: '6px',
          alignItems: 'baseline',
        },
      },
      h('span', { style: CELL_GUTTER }, h('span', {
        style: { ...chip, cursor: 'pointer' },
        title: currentMode === 'none'
          ? '编号：不显示（点击改为按对话编号）'
          : '编号：按对话编号（点击改为不显示）',
        onClick: (event) => {
          event.stopPropagation();
          const next = currentMode === 'none' ? 'conversation' : 'none';
          setCurrentMode(next);
          setMode(next);
        },
      }, '审批')),
      h('span', { style: { ...CELL_LABEL, display: 'flex', alignItems: 'baseline', gap: '6px' } },
        h('span', { style: { flex: 'none' } }, seqLabel === '' ? '申请说明' : seqLabel),
        seqLabel === '' ? null : h('span', {
          style: {
            flex: '1', minWidth: 0, height: 0,
            borderBottom: '1.5px solid ' + THEME.muted,
            opacity: 0.45,
          },
        })),
      h('span', {
        style: {
          ...CELL_VALUE,
          fontWeight: 600,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: open ? 'normal' : 'nowrap',
        },
      }, title.action),
      bodyCells));
    }

    /** Settings page shown under Settings → 审批说明. */
    function SettingsPage() {
      const [current, setCurrent] = React.useState(mode);
      React.useEffect(() => {
        const listener = (next) => setCurrent(next);
        modeListeners.add(listener);
        return () => {
          modeListeners.delete(listener);
        };
      }, []);
      const choose = (next) => {
        setCurrent(next);
        setMode(next);
      };
      const option = (value, label, hint) => h('button', {
        type: 'button',
        onClick: () => choose(value),
        style: {
          flex: '1',
          minWidth: 0,
          textAlign: 'left',
          padding: '10px 12px',
          borderRadius: '8px',
          border: '1px solid ' + (current === value ? THEME.accent : THEME.border),
          background: current === value ? THEME.chipBg : 'transparent',
          color: 'inherit',
          cursor: 'pointer',
          font: 'inherit',
        },
      },
      h('div', { style: { fontWeight: 600, marginBottom: '2px' } }, label),
      h('div', { style: { color: THEME.muted, fontSize: '0.85em' } }, hint));

      return h('div', { style: { padding: '4px 0' } },
        h('div', { style: { fontWeight: 600, marginBottom: '4px' } }, '编号方式'),
        h('div', { style: { color: THEME.muted, fontSize: '0.85em', marginBottom: '10px' } },
          '审批说明卡片左上角的「第 N 次」从哪里数。'),
        h('div', { style: { display: 'flex', gap: '8px' } },
          option('conversation', '按对话编号', '只看当前会话的卡片顺序，换会话从 1 开始'),
          option('none', '不显示编号', '卡片只留「审批」和动作描述')));
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('conversation.chat.markdown.fence', () => ctx.slots.register({
          name: 'conversation.chat.markdown.fence',
          key: 'approval',
          id: 'approval-notes',
        }, ApprovalNote));
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'approval-notes',
          order: 60,
          label: '审批说明',
        }, SettingsPage));
      },
    };
  },
});

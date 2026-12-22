import React from 'react'
import { templates } from '../project/dossier.ts'

// Original category marks stand in for missing artwork, never for canon.
function Mark({ kind, portrait }) {
  switch (kind) {
    case 'character':
      if (portrait === 'female')
        return (
          <>
            <path d="M46 201Q50 173 93 155L114 139 114 112Q88 105 84 71C81 36 113 21 141 22Q179 22 182 59L178 74 188 93 179 97 175 112Q172 121 152 121L154 140 186 160Q215 174 220 201Z" />
            <path d="M73 91Q45 61 65 43Q77 32 94 41Q124 8 160 25Q183 33 189 62Q168 59 152 44Q146 68 128 76Q121 92 125 115L105 141Q71 159 64 181L57 152Q46 127 73 91Z" />
            <g fill="none" stroke="var(--slab)">
              <path d="M64 166Q96 116 96 91Q85 69 101 46M74 88Q61 58 90 48M152 45Q140 52 128 76L128 104 145 121H153M116 135L147 159 154 139M101 150L153 186 170 151M155 199L187 162" />
              <circle cx="127" cy="84" r="11" />
            </g>
            <path
              fill="var(--signal)"
              stroke="none"
              d="M127 78L133 84 127 110 121 84ZM83 58L91 47 97 52 88 63ZM150 174L157 165 164 174 157 183Z"
            />
          </>
        )
      if (portrait === 'neutral')
        return (
          <>
            <path d="M55 201Q61 165 106 151L111 127Q92 111 92 73C92 9 188 9 188 73Q188 111 169 127L174 151Q219 165 225 201Z" />
            <g stroke="var(--slab)" fill="none">
              <path d="M92 72Q140 47 188 72M105 107L119 126 140 135 161 126 175 107M140 26V58M107 143L140 162 173 143M83 162L140 198 197 162M140 163V198" />
              <circle cx="140" cy="86" r="24" strokeDasharray="3 4" />
            </g>
            <path
              fill="var(--signal)"
              stroke="none"
              d="M140 65L146 81 161 86 146 91 140 107 134 91 119 86 134 81ZM128 164L140 171 152 164 140 180Z"
            />
          </>
        )
      return (
        <>
          <path d="M52 202L60 173 83 160 95 137 104 134 107 113Q89 102 86 73Q88 31 136 27Q174 25 184 61L181 85 190 101 182 106 179 120Q178 128 158 128L159 143 185 158 194 176 226 201Z" />
          <path d="M86 86Q68 65 89 41Q110 14 152 24L181 35 190 57 165 52 148 75 121 82 111 115Z" />
          <g stroke="var(--slab)" fill="none">
            <path d="M93 145L122 157 150 171 160 142M101 128L130 144 159 151 169 164M74 185L114 165 107 152M156 200L165 176 183 166M121 80L119 113 135 128 160 128M130 58L153 36" />
            <circle cx="119" cy="85" r="15" />
            <path d="M105 85H133M119 76V94M89 59L118 47 128 27" />
          </g>
          <path
            fill="var(--signal)"
            stroke="none"
            d="M76 179L100 168 105 174 82 186ZM111 86L120 77 129 86 120 94Z"
          />
        </>
      )
    case 'faction':
      return (
        <g fillRule="evenodd">
          <path d="M140 20L213 62V137L140 180 67 137V62ZM140 33L79 69V131L140 167 201 131V69Z" />
          <path d="M140 45L157 78 140 149 123 78ZM89 74L113 89 127 141 89 117ZM191 74L167 89 153 141 191 117Z" />
          <path d="M140 69L147 81 140 97 133 81Z" fill="var(--signal)" />
        </g>
      )
    case 'location':
      return (
        <>
          <path d="M39 177L65 157 92 150 114 127 154 134 195 151 217 173 245 181Z" />
          <path d="M114 142L127 61H153L165 143ZM119 58H161V65H119ZM121 38L140 23 159 38ZM124 40H156V57H124Z" />
          <g stroke="var(--slab)" fill="none">
            <path d="M141 68L147 125 195 151M116 121L163 109M123 93L158 84M85 176L113 148 130 145M180 176L170 157 152 154" />
          </g>
          <path d="M134 43H147V55H134ZM153 49L231 27V54Z" stroke="none" fill="var(--signal)" />
        </>
      )
    case 'object':
      return (
        <>
          <path d="M140 27L205 64V139L140 176 75 139V64Z" />
          <g fill="none" stroke="var(--slab)" strokeWidth="1.5">
            <path d="M75 64L140 102 205 64M140 102V176M75 78L140 116 205 78M88 72V131L140 161 192 131V72M100 48L165 87V147" />
          </g>
          <path fill="var(--signal)" d="M125 64L140 55 155 64 140 73ZM104 108V124L119 132V116Z" />
        </>
      )
    case 'thread':
      return (
        <g fill="none" strokeWidth="5">
          <path d="M47 145C119 145 102 51 161 51H211M47 84C136 84 133 145 207 145" />
          <path d="M47 145C119 145 112 102 169 102H232" stroke="var(--signal)" />
          {[
            [47, 145],
            [47, 84],
            [213, 51],
            [207, 145],
            [133, 100]
          ].map(([x, y]) => (
            <circle key={x + '-' + y} cx={x} cy={y} r="9" fill="var(--slab)" />
          ))}
        </g>
      )
    case 'lore':
      return (
        <>
          <g fill="none" strokeWidth="2">
            <circle cx="140" cy="100" r="72" />
            <circle cx="140" cy="100" r="45" />
            <path d="M140 28L203 136H77ZM140 172L203 64H77Z" />
          </g>
          <path d="M140 18L152 88 210 100 152 112 140 182 128 112 70 100 128 88Z" />
          <circle cx="140" cy="100" r="10" fill="var(--signal)" />
        </>
      )
  }
}

export function DossierArt({ kind, image, label, name, id, gender, compact = false }) {
  const [broken, fail] = React.useState()
  const viewer = React.useRef(null)
  const ready = !!image && image !== broken
  const seed = Array.from(id).reduce((n, c) => (Math.imul(n, 31) + c.codePointAt(0)) >>> 0, 0)
  const initials = Array.from(name).slice(0, 2)
  const person = kind === 'character'
  const value = String(gender ?? '').trim()
  const portrait = /^(男|男性|male|m)$/i.test(value)
    ? 'male'
    : /^(女|女性|female|f)$/i.test(value)
      ? 'female'
      : 'neutral'
  const tones = ['--mark', '--flare', '--blue', '--org', '--rose', '--gold']
  const style = person ? { '--signal': 'var(' + tones[seed % tones.length] + ')' } : undefined
  return (
    <span
      className="dwSpecimen"
      data-kind={kind}
      data-photo={ready}
      data-portrait={person && !ready ? portrait : undefined}
      style={style}
    >
      {ready ? (
        <img src={image} alt={label} onError={() => fail(image)} />
      ) : (
        <svg viewBox="0 0 280 200" aria-hidden="true" fill="none" preserveAspectRatio="xMidYMid meet">
          {person && (
            <>
              <path d="M0 0H88L35 200H0Z" fill="var(--signal)" opacity=".15" />
              <path d="M88 0L35 200" stroke="var(--signal)" opacity=".5" />
              <g fill="currentColor" fontWeight="800" fontSize="48" textAnchor="middle">
                {initials.map((char, i) => (
                  <text key={i} x="39" y={67 + i * 50}>
                    {char}
                  </text>
                ))}
              </g>
              <g fill="currentColor" opacity=".7">
                {Array.from({ length: 19 }, (_, i) => (
                  <rect key={i} x={9 + i * 3} y="135" width={(seed >> i) & 1 ? 2.4 : 1} height="15" />
                ))}
              </g>
            </>
          )}
          <g transform={person ? 'translate(37 0)' : undefined}>
            <g stroke="currentColor" strokeWidth=".6" opacity=".45">
              <circle cx="140" cy="100" r="90" strokeDasharray="1 3.04" />
              <circle cx="140" cy="100" r="84" />
              <circle cx="140" cy="100" r="60" strokeDasharray="3 7" />
              <path d="M140 0V200M0 100H280M44 4L236 196M44 196L236 4" />
              {!person &&
                Array.from({ length: 13 }, (_, i) => (
                  <path key={i} d={'M24 ' + (52 + i * 8) + 'h' + (i % 3 ? 4 : 10)} />
                ))}
            </g>
            <circle cx="140" cy="100" r="74" fill="var(--signal)" opacity=".23" />
            <path
              d="M61 115A81 81 0 0 1 114 23M216 73A81 81 0 0 1 206 147"
              stroke="var(--signal)"
              strokeWidth="3"
            />
            <g fill="currentColor" stroke="currentColor" strokeLinejoin="round">
              <Mark kind={kind} portrait={portrait} />
            </g>
            <g fill="none" stroke="var(--signal)" strokeWidth="1.3">
              <path d="M40 70H87L107 90H162M177 125H233L251 107H280" strokeDasharray="2 2" />
              <path d="M224 144V158H210M55 56V42H69M55 144V158H69M224 56V42H210" />
            </g>
          </g>
        </svg>
      )}
      <span className="dwSpecCode" aria-hidden="true">
        {templates[kind].code} / {ready ? 'REF' : 'ID'}
      </span>
      {!compact && !ready && <span className="dwSpecHint">类型标识</span>}
      {!compact && ready && (
        <>
          <button type="button" className="dwZoom" onClick={() => viewer.current.showModal()}>
            放大设定图 ↗
          </button>
          <dialog ref={viewer} className="dwArtView" aria-label={name + '的设定图'}>
            <div className="dwFlex">
              <strong>
                {name}　<small>{label}</small>
              </strong>
              <button type="button" onClick={() => viewer.current.close()}>
                关闭大图
              </button>
            </div>
            <img src={image} alt={label} />
          </dialog>
        </>
      )}
    </span>
  )
}

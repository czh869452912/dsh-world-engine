import { blank } from '../project/model.js';
export function campus(name) {
    const p = blank(name);
    p.horizon = 3;
    p.domains = { 邀约对象: ['小满', '夏禾'], 答复: ['转交', '赴约'] };
    p.actions = [
        {
            id: 'invite',
            at: 0,
            actor: '林澈',
            sets: { 邀约对象: '小满' },
            fragment: {
                track: '文化祭',
                title: '纸条的正面',
                detail: '林澈在纸条的正面写了小满的名字。',
                relation: ['林澈', '小满', '邀请']
            },
            messages: [{ to: '林澈', via: '亲笔', believes: { 邀约对象: '小满' } }]
        },
        {
            id: 'fold',
            at: 1,
            actor: '小满',
            after: ['invite'],
            fragment: {
                track: '纸条',
                title: '夹在同桌的书里',
                detail: '小满只读到背面的邀约，以为林澈要约夏禾。',
                relation: ['小满', '夏禾', '同桌']
            },
            messages: [
                {
                    to: '小满',
                    via: '纸条背面',
                    believes: { 邀约对象: '夏禾' },
                    memory: {
                        note: '那行字明明是林澈写的。',
                        attitude: {
                            person: '林澈',
                            aspects: { 好感: '暗恋', 顾虑: '怕被当成自作多情', 心愿: '想和他一起逛文化祭' }
                        }
                    }
                }
            ]
        },
        {
            id: 'clarify',
            at: 1,
            actor: '夏禾',
            fragment: { track: '助攻', title: '发出语音', detail: '夏禾看见了纸条正面，发语音提醒小满。' },
            messages: [
                {
                    to: '小满',
                    via: '夏禾的语音',
                    delay: 3,
                    believes: { 邀约对象: '小满' },
                    memory: {
                        note: '原来正面写着我的名字。',
                        attitude: { person: '林澈', aspects: { 顾虑: '不知道该怎么把纸条要回来' } }
                    }
                }
            ]
        },
        ...['夏禾', '小满'].map((who, i) => ({
            id: i ? 'date' : 'pass',
            actor: '小满',
            choice: '答复',
            at: 3,
            until: 3,
            expects: { 邀约对象: who },
            sets: { 答复: i ? '赴约' : '转交' },
            fragment: {
                track: '文化祭',
                title: i ? '亲自赴约' : '帮忙转交',
                detail: i ? '小满悄悄把纸条收进了口袋。' : '小满把纸条推到同桌面前。'
            }
        }))
    ];
    p.passages = [
        {
            id: 'opening',
            event: 'fold',
            chapter: '背面',
            version: '1',
            reveals: ['fold'],
            text: '“文化祭，四点，钟楼下。”小满一眼就认出了林澈的笔迹。可惜，纸条是从夏禾的课本里掉出来的。'
        }
    ];
    return p;
}

// Author reference sheets for new samples. Keep these separate from the
// engine fixtures and never infer a value from a name or another book.
export const harborDossiers = [
    {
        kind: 'character',
        id: '沈澄',
        name: '沈澄',
        aliases: ['守塔人'],
        profile: {
            性别: '女',
            身份: '西灯塔守塔人',
            常驻地: '西灯塔',
            随身物: '父亲留下的铜印',
            动机: '追查沈舟的去向'
        },
        summary: '风暴将至，她得先让灯塔重新亮起来。那枚缺了一角的铜印，或许能解释父亲为什么离港。'
    },
    {
        kind: 'character',
        id: '罗岚',
        name: '罗岚',
        profile: { 性别: '待定', 身份: '港务长', 职责: '核对港簿与航道状况' },
        summary: '入夜前必须决定是否封港。'
    },
    {
        kind: 'character',
        id: '陆七',
        name: '陆七',
        profile: { 性别: '待定', 身份: '信使', 交通工具: '快艇' },
        summary: '出港簿上的最后一个名字。'
    },
    {
        kind: 'character',
        id: '沈舟',
        name: '沈舟',
        profile: { 性别: '男', 身份: '沈澄的父亲', 辨识物: '船尾蓝布' },
        summary: '他的笔迹留在一封藏于油箱夹层的信上。'
    },
    {
        kind: 'faction',
        id: '港务处',
        name: '港务处',
        profile: { 性质: '港口管理机构', 目标: '维持航道安全', 凭据: '出港簿' },
        summary: '负责港内船只登记与封港调度。'
    },
    {
        kind: 'location',
        id: '西灯塔',
        name: '西灯塔',
        profile: { 类型: '助航设施', 方位: '港湾西侧', 地标: '堤岸尽头的信号灯' },
        summary: '灯火可以照出海面，也让远处的船看得见岸。'
    },
    {
        kind: 'object',
        id: '铜印',
        name: '铜印',
        profile: { 类别: '信物', 用途: '比对火漆印痕', 材质: '铜', 特征: '右下角有缺口' },
        summary: '从石缝里拾得，曾由沈舟随身携带。'
    },
    {
        kind: 'lore',
        id: '封港',
        name: '风暴封港',
        profile: { 范围: '港内航道', 内容: '风暴来临时由港务长决定是否封港。' },
        summary: '夜汛将改变出航的时机。'
    }
];
export const sampleDossiers = {
    campus: [
        {
            kind: 'character',
            id: '林澈',
            name: '林澈',
            profile: { 性别: '待定', 身份: '邀约人', 约定时间: '四点', 约定地点: '钟楼下' }
        },
        {
            kind: 'character',
            id: '小满',
            name: '小满',
            profile: { 性别: '待定', 身份: '收信人', 同桌: '夏禾' },
            summary: '一眼就能认出林澈的笔迹。'
        },
        {
            kind: 'character',
            id: '夏禾',
            name: '夏禾',
            profile: { 性别: '待定', 身份: '小满的同桌', 同桌: '小满', 联系方式: '语音' }
        },
        {
            kind: 'object',
            id: '纸条',
            name: '文化祭纸条',
            profile: { 类别: '手写留言', 用途: '传递邀约', 正面: '收信人的名字', 背面: '时间和地点' }
        }
    ],
    tide: [
        {
            kind: 'character',
            id: '沈澄',
            name: '沈澄',
            profile: { 性别: '待定', 身份: '领航', 所属: '渡船会', 职责: '清点船只与安排引航' }
        },
        {
            kind: 'character',
            id: '罗岚',
            name: '罗岚',
            profile: { 性别: '待定', 身份: '瞭望', 所属: '渡船会', 通讯方式: '三声哨' }
        },
        { kind: 'character', id: '陆七', name: '陆七', profile: { 性别: '待定', 身份: '账房', 所属: '渡船会' } },
        { kind: 'faction', id: '渡船会', name: '渡船会', profile: { 性质: '渡运组织', 目标: '守住雾中的航路' } },
        {
            kind: 'object',
            id: '水尺',
            name: '新水尺',
            profile: { 类别: '测量工具', 用途: '复核潮位', 位置: '堤旁' }
        }
    ],
    pact: [
        {
            kind: 'character',
            id: '沈澄',
            name: '沈澄',
            profile: { 性别: '待定', 身份: '渡船会代表', 谈判筹码: '快艇、灯油' }
        },
        {
            kind: 'character',
            id: '罗岚',
            name: '罗岚',
            profile: { 性别: '待定', 身份: '观潮局代表', 谈判筹码: '海图' }
        },
        {
            kind: 'faction',
            id: '渡船会',
            name: '渡船会',
            profile: { 性质: '渡运组织', 目标: '运送灾民', 代表: '沈澄' }
        },
        {
            kind: 'faction',
            id: '观潮局',
            name: '观潮局',
            profile: { 性质: '水道管理机构', 目标: '守住水道', 代表: '罗岚' }
        }
    ]
};

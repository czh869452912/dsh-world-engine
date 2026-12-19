# 《西灯塔》乐器采样

取自 Versilian Studios 与 Sam Gossner 发布的 [VSCO 2 Community Edition](https://versilian-studios.com/vsco-community/) 及其中附带的 VSCO 1 打击乐与 Upright No. 1。另致谢上游鸣谢的 Ivy Audio / Simon Dalzell。使用 [CC0 1.0](LICENSE.txt) 授权。保留[上游制作人员与版本说明](https://github.com/sgossner/VSCO-2-CE/blob/440300901dfe9275fd84e0b7763af1f8443ae62e/Readme.txt)。

源文件来自 [sgossner/VSCO-2-CE 4403009](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e)，下载后逐一核对 Git blob。文件名数字为 MIDI 音高，key 为立式钢琴，vc、va、vn 依次为大提琴、中提琴和小提琴组。保留钢琴立体声，弦乐与打击乐折为单声道。截取起音和延音，轻度高通，修整尾音并统一峰值，转存为 16 位 FLAC。钢琴与弦乐为 32 kHz，打击乐为 44.1 kHz。制作脚本离线读取，乐曲、合成音色与拟音见 [music.py](../music.py)。

| 本地文件 | 仓库内原路径 |
| --- | --- |
| [key49.flac](key49.flac) | `Keys/Upright Piano/Player_dyn1_rr1_014.wav` |
| [key53.flac](key53.flac) | `Keys/Upright Piano/Player_dyn1_rr1_016.wav` |
| [key57.flac](key57.flac) | `Keys/Upright Piano/Player_dyn1_rr1_018.wav` |
| [key61.flac](key61.flac) | `Keys/Upright Piano/Player_dyn1_rr1_020.wav` |
| [key65.flac](key65.flac) | `Keys/Upright Piano/Player_dyn1_rr1_022.wav` |
| [key69.flac](key69.flac) | `Keys/Upright Piano/Player_dyn1_rr1_024.wav` |
| [key73.flac](key73.flac) | `Keys/Upright Piano/Player_dyn1_rr1_026.wav` |
| [key77.flac](key77.flac) | `Keys/Upright Piano/Player_dyn1_rr1_028.wav` |
| [key81.flac](key81.flac) | `Keys/Upright Piano/Player_dyn1_rr1_030.wav` |
| [key85.flac](key85.flac) | `Keys/Upright Piano/Player_dyn1_rr1_032.wav` |
| [vc43.flac](vc43.flac) | `Strings/Cello Section/susvib/susvib_G1_v1_1.wav` |
| [vc47.flac](vc47.flac) | `Strings/Cello Section/susvib/susvib_B1_v1_1.wav` |
| [vc50.flac](vc50.flac) | `Strings/Cello Section/susvib/susvib_D2_v1_1.wav` |
| [vc53.flac](vc53.flac) | `Strings/Cello Section/susvib/susvib_F2_v1_1.wav` |
| [vc57.flac](vc57.flac) | `Strings/Cello Section/susvib/susvib_A2_v1_1.wav` |
| [vc60.flac](vc60.flac) | `Strings/Cello Section/susvib/susvib_C3_v1_1.wav` |
| [vc64.flac](vc64.flac) | `Strings/Cello Section/susvib/susvib_E3_v1_1.wav` |
| [va55.flac](va55.flac) | `Strings/Viola Section/susvib/ViolaEns_susvib_G2_v1_1.wav` |
| [va59.flac](va59.flac) | `Strings/Viola Section/susvib/ViolaEns_susvib_B2_v1_1.wav` |
| [va62.flac](va62.flac) | `Strings/Viola Section/susvib/ViolaEns_susvib_D3_v1_1.wav` |
| [va65.flac](va65.flac) | `Strings/Viola Section/susvib/ViolaEns_susvib_F3_v1_1.wav` |
| [va69.flac](va69.flac) | `Strings/Viola Section/susvib/ViolaEns_susvib_A3_v1_1.wav` |
| [vn66.flac](vn66.flac) | `Strings/Violin Section/susVib/VlnEns_susVib_F#3_v1.wav` |
| [vn69.flac](vn69.flac) | `Strings/Violin Section/susVib/VlnEns_susVib_A3_v1.wav` |
| [vn72.flac](vn72.flac) | `Strings/Violin Section/susVib/VlnEns_susVib_C4_v1.wav` |
| [vn76.flac](vn76.flac) | `Strings/Violin Section/susVib/VlnEns_susVib_E4_v1.wav` |
| [vn79.flac](vn79.flac) | `Strings/Violin Section/susVib/VlnEns_susVib_G4_v1.wav` |
| [vn83.flac](vn83.flac) | `Strings/Violin Section/susVib/VlnEns_susVib_B4_v1.wav` |
| [disc.flac](disc.flac) | `VSCO 1 Percussion/varMetal/various/brake_mf_1.wav` |
| [rim.flac](rim.flac) | `VSCO 1 Percussion/varMetal/various/brake_mp.wav` |
| [shake.flac](shake.flac) | `VSCO 1 Percussion/varMetal/various/cabasa_2.wav` |
| [sift.flac](sift.flac) | `VSCO 1 Percussion/varMetal/various/cabasa_5.wav` |
| [shimmer.flac](shimmer.flac) | `VSCO 1 Percussion/varMetal/various/bell_tree_metalscrape1.wav` |

## 纸张拟音

另取自 Cori Samuel（cori）录制的 [Old book](https://commons.wikimedia.org/wiki/File:Old_book.ogg)，PDSounds 603，作者将录音置于公有领域。原始 Ogg 的 SHA-256 为 `331c2a5669d23e586dd81b2f9f4ba40acd7de7169e33030b94577409bfd1b26c`。截取下列片段，滤去低频触碰声，修整首尾后转存为 48 kHz、单声道、16 位 FLAC。只送入拟音分轨。

| 文件 | 原录音时间（秒） | 用途 |
| --- | --- | --- |
| [card.flac](card.flac) | 31.34–32.24 | 人物卡翻面 |
| [paper.flac](paper.flac) | 22.97–24.49 | 展开信纸 |
| [folio.flac](folio.flac) | 27.14–28.29 | 信封和书页 |
| [block.flac](block.flac) | 34.14–34.81 | 信封和书本落下 |

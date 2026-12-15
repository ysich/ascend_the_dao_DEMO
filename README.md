# 山中一甲子 · 雁回渡

原创修仙单机 Demo。你在十六岁捞起一只蜂箱，在甲子潮归来前修炼、结交渡口人物，并为八息周天布阵。

## 下载游玩

1. [下载单文件离线版](https://raw.githubusercontent.com/ysich/ascend_the_dao_DEMO/main/dist/%E5%B1%B1%E4%B8%AD%E4%B8%80%E7%94%B2%E5%AD%90-Demo.html)。如果浏览器显示源码，右键链接并选择「链接另存为」，保留 `.html` 扩展名。
2. 用浏览器打开下载的 HTML 文件即可离线游玩。点击法器和阵格布阵，电脑上也可拖放。斗法自动进行，可暂停和加速。

进度保存在当前浏览器中。可从「存档与帮助」菜单导出纪事，在其他浏览器中导入。

## 运行和编辑源码

克隆仓库或用 GitHub 的 **Code → Download ZIP** 下载并解压。在项目根目录运行以下命令，然后打开 `http://127.0.0.1:8000/`。需安装 Python 3。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

`index.html` 是入口，`app.js` 管理界面和存档，`logic.js` 定义战斗和剧情规则，`game.css` 管理样式，`art.js` 和 `audio.js` 在本地生成画面和声音。编辑后刷新浏览器即可。

使用 Node.js 26.11.1 运行 `npm test` 即可检查游戏规则。修改后需要生成新的离线文件时，先运行 `npm ci`，再指定一个新文件名。

```sh
npm run build:offline -- ./山中一甲子-本地版.html
```

可选的浏览器回归测试使用已安装的 Chromium 浏览器。将 `SHANZHONG_BROWSER` 设为其可执行文件路径后运行以下命令，截图会写入指定目录。

```sh
npm run test:offline -- 'dist/山中一甲子-Demo.html' ./test-screenshots
```

## 致谢

故事和玩法来自提供的原作设计。山水、剪影、特效和配乐为本 Demo 原创，详见[素材来源清单](design/assets.csv)。原交付的单文件由 OpenGame 的构建工具生成。

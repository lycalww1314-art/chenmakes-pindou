# chenmakes 拼豆生成器（独立网页版）

功能：上传照片转拼豆图纸（29/52/78/104格）、色号标注、用豆清单、导出PNG；卡密激活日卡¥1/周卡¥6.6/永久¥9.9，未激活预览带水印，一卡绑一设备。

本地测试已通过：/health healthy、首页可打开、管理员生成卡密接口可用（测试卡已清理）。

## Altare 部署评估（重要）
- Altare Always Free：4GiB/125%CPU/15GiB/**1个应用**。
- 现有应用 xianyu-super-butler（新加坡，https://xianyu-super-butler.go.altare.global/）占满免费额度，且因海外IP闲鱼扫不上、实际闲置，本地部署才是主力。
- 结论：**不能共存**。要部署拼豆生成器必须替换/删除 xianyu-super-butler，或另找免费托管。
- 按任务要求：替换前先报告，未直接删除。需晨哥确认替换后，由主代理用浏览器进 Altare 控制台操作。

## 替换部署步骤（确认后执行）
1. 把本目录推到 GitHub 仓库或构建 Docker 镜像推 GHCR。
2. Altare 控制台删除 xianyu-super-butler 应用（释放额度，数据 /app/data 将丢失——本地主力不受影响）。
3. 新建 Docker 镜像应用 chenmakes-pindou，端口8080，环境变量 ADMIN_TOKEN=<自设强口令>、DATA_DIR=/app/data，持久化 /app/data。
4. 域名形如 https://chenmakes-pindou.go.altare.global/ ，打开测试 /health 和首页。
5. 用 ADMIN_TOKEN 调 POST /api/admin/generate 生成日/周/永久卡，入闲鱼自动发货库存。

注意：当前色卡为20色基础版（空间版为291色五品牌），上架前建议升级色卡数据；卡密数据在 /app/data/keys.json 需持久化备份。

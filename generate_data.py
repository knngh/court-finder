#!/usr/bin/env python3
"""直接生成小程序可用的球场数据 JSON 文件"""
import json
import os

def generate_courts_json():
    courts = [
        # ===== 深圳 =====
        {"id":"1","name":"深圳中心公园篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":22.5490,"lng":114.0780,"free":True,"price":"免费","feeDesc":"免费","rating":4.5,"address":"福田区华富路中心公园内","city":"深圳","district":"福田区","hours":"全天开放","review":"市中心免费球场，工作日白天人少","tags":["灯光","塑胶地面","有围网","免费"],"status":"open","indoor":False,"hasLight":True},
        {"id":"2","name":"莲花山公园篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":22.5530,"lng":114.0580,"free":True,"price":"免费","feeDesc":"免费","rating":4.7,"address":"福田区红荔路6030号莲花山公园","city":"深圳","district":"福田区","hours":"6:00-22:00","review":"莲花山脚下，打完球还可以爬山","tags":["公园内","灯光","塑胶地面"],"status":"open","indoor":False,"hasLight":True},
        {"id":"3","name":"笔架山公园足球场","type":"football","icon":"⚽","typeName":"足球","lat":22.5680,"lng":114.0840,"free":True,"price":"免费（需预约）","feeDesc":"免费（需预约）","rating":4.3,"address":"福田区梅岗路笔架山公园","city":"深圳","district":"福田区","hours":"8:00-18:00","review":"天然草坪，环境好，需提前在i深圳APP预约","tags":["公园内","天然草坪","需预约"],"status":"open","indoor":False,"hasLight":False},
        {"id":"4","name":"深圳体育馆室外篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":22.5490,"lng":114.0900,"free":False,"price":"¥10/人/次","feeDesc":"10元/人/次","rating":4.4,"address":"福田区笋岗西路深圳体育馆","city":"深圳","district":"福田区","hours":"9:00-21:00","review":"标准室外场地，性价比高","tags":["标准场地","灯光","有停车位"],"status":"open","indoor":False,"hasLight":True},
        {"id":"5","name":"深圳湾体育中心室外篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":22.5180,"lng":113.9500,"free":False,"price":"¥20/人/次","feeDesc":"20元/人/次","rating":4.6,"address":"南山区滨海大道3001号","city":"深圳","district":"南山区","hours":"8:00-22:00","review":"春茧旁边，场地条件一流","tags":["标准场地","灯光","停车方便"],"status":"open","indoor":False,"hasLight":True},
        {"id":"6","name":"大沙河公园篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":22.5430,"lng":113.9650,"free":True,"price":"免费","feeDesc":"免费","rating":4.2,"address":"南山区北环大道8228号大沙河公园","city":"深圳","district":"南山区","hours":"6:00-22:00","review":"公园免费球场，傍晚较多人","tags":["公园内","免费","水泥地面"],"status":"open","indoor":False,"hasLight":True},
        {"id":"7","name":"深圳大学城体育中心羽毛球场","type":"badminton","icon":"🏸","typeName":"羽毛球","lat":22.5950,"lng":113.9750,"free":False,"price":"¥30/小时","feeDesc":"30元/小时","rating":4.5,"address":"南山区丽水路大学城体育中心","city":"深圳","district":"南山区","hours":"9:00-21:00","review":"室内场地，需要提前预订","tags":["室内","标准场地","有淋浴"],"status":"open","indoor":True,"hasLight":True},
        {"id":"8","name":"南山文体中心羽毛球场","type":"badminton","icon":"🏸","typeName":"羽毛球","lat":22.5330,"lng":113.9240,"free":False,"price":"¥40/小时","feeDesc":"40元/小时","rating":4.6,"address":"南山区南山大道南头街62号","city":"深圳","district":"南山区","hours":"9:00-22:00","review":"设施齐全，交通便利","tags":["室内","空调","淋浴"],"status":"open","indoor":True,"hasLight":True},
        {"id":"9","name":"东湖公园篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":22.5650,"lng":114.1450,"free":True,"price":"免费","feeDesc":"免费","rating":4.3,"address":"罗湖区爱国路东湖公园","city":"深圳","district":"罗湖区","hours":"6:00-22:00","review":"公园内环境好，免费球场","tags":["公园内","免费","塑胶地面"],"status":"open","indoor":False,"hasLight":True},
        {"id":"10","name":"洪湖公园篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":22.5700,"lng":114.1170,"free":True,"price":"免费","feeDesc":"免费","rating":4.1,"address":"罗湖区文锦北路洪湖公园","city":"深圳","district":"罗湖区","hours":"6:00-21:00","review":"适合晨练打球","tags":["公园内","免费","水泥地面"],"status":"open","indoor":False,"hasLight":False},
        {"id":"11","name":"宝安公园篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":22.5800,"lng":113.8900,"free":True,"price":"免费","feeDesc":"免费","rating":4.0,"address":"宝安区公园路宝安公园","city":"深圳","district":"宝安区","hours":"6:00-22:00","review":"宝安片区不错的免费球场","tags":["公园内","免费"],"status":"open","indoor":False,"hasLight":True},
        {"id":"12","name":"宝安体育中心室外足球场","type":"football","icon":"⚽","typeName":"足球","lat":22.5580,"lng":113.8720,"free":False,"price":"¥200/场/2小时","feeDesc":"200元/场/2小时","rating":4.5,"address":"宝安区裕安一路宝安体育中心","city":"深圳","district":"宝安区","hours":"9:00-22:00","review":"标准11人制场地，需提前预约","tags":["标准场地","灯光","看台"],"status":"open","indoor":False,"hasLight":True},
        {"id":"13","name":"龙城公园篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":22.7200,"lng":114.2400,"free":True,"price":"免费","feeDesc":"免费","rating":4.4,"address":"龙岗区龙翔大道龙城公园","city":"深圳","district":"龙岗区","hours":"6:00-22:00","review":"龙岗最好的免费篮球场之一","tags":["公园内","免费","塑胶地面"],"status":"open","indoor":False,"hasLight":True},
        {"id":"14","name":"大运中心篮球公园","type":"basketball","icon":"🏀","typeName":"篮球","lat":22.6960,"lng":114.2130,"free":False,"price":"¥15/人/次","feeDesc":"15元/人/次","rating":4.7,"address":"龙岗区龙翔大道深圳大运中心","city":"深圳","district":"龙岗区","hours":"9:00-21:00","review":"设施一流，大运会场馆改的","tags":["标准场地","灯光","免费停车"],"status":"open","indoor":False,"hasLight":True},
        {"id":"15","name":"龙华文化广场篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":22.6570,"lng":114.0350,"free":True,"price":"免费","feeDesc":"免费","rating":4.2,"address":"龙华区东环二路龙华文化广场","city":"深圳","district":"龙华区","hours":"6:00-22:00","review":"龙华区中心，交通方便","tags":["免费","灯光","交通便利"],"status":"open","indoor":False,"hasLight":True},
        {"id":"16","name":"观澜湖生态体育园网球场","type":"tennis","icon":"🎾","typeName":"网球","lat":22.7200,"lng":114.0850,"free":False,"price":"¥50/小时","feeDesc":"50元/小时","rating":4.4,"address":"龙华区观澜高尔夫大道1号","city":"深圳","district":"龙华区","hours":"9:00-21:00","review":"环境优美，适合休闲运动","tags":["标准场地","环境好","停车方便"],"status":"open","indoor":False,"hasLight":True},
        # ===== 广州 =====
        {"id":"17","name":"天河体育中心篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":23.1320,"lng":113.3230,"free":False,"price":"¥10/人/次","feeDesc":"10元/人/次","rating":4.5,"address":"天河区天河路299号","city":"广州","district":"天河区","hours":"8:00-21:00","review":"广州市中心最方便的球场","tags":["交通便利","灯光","人流量大"],"status":"open","indoor":False,"hasLight":True},
        {"id":"18","name":"越秀公园篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":23.1400,"lng":113.2680,"free":True,"price":"免费","feeDesc":"免费","rating":4.4,"address":"越秀区解放北路越秀公园","city":"广州","district":"越秀区","hours":"6:00-22:00","review":"老城区免费球场，环境优美","tags":["公园内","免费","灯光"],"status":"open","indoor":False,"hasLight":True},
        {"id":"19","name":"广州体育馆羽毛球场","type":"badminton","icon":"🏸","typeName":"羽毛球","lat":23.1900,"lng":113.2700,"free":False,"price":"¥50/小时","feeDesc":"50元/小时","rating":4.6,"address":"白云区白云大道南783号","city":"广州","district":"白云区","hours":"9:00-22:00","review":"专业级别场馆，设施齐全","tags":["室内","专业场馆","有培训"],"status":"open","indoor":True,"hasLight":True},
        {"id":"20","name":"花城广场五人足球场","type":"football","icon":"⚽","typeName":"足球","lat":23.1190,"lng":113.3240,"free":True,"price":"免费（需预约）","feeDesc":"免费（需预约）","rating":4.7,"address":"天河区花城广场内","city":"广州","district":"天河区","hours":"8:00-18:00","review":"CBD里的免费足球场，超赞！需抢号","tags":["CBD","免费","需预约","五人制"],"status":"busy","indoor":False,"hasLight":False},
        # ===== 北京 =====
        {"id":"21","name":"奥林匹克森林公园篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":40.0200,"lng":116.3920,"free":True,"price":"免费","feeDesc":"免费","rating":4.6,"address":"朝阳区科荟路奥林匹克森林公园","city":"北京","district":"朝阳区","hours":"6:00-20:00","review":"奥森公园内，运动环境极佳","tags":["公园内","免费","塑胶地面"],"status":"open","indoor":False,"hasLight":False},
        {"id":"22","name":"朝阳公园篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":39.9390,"lng":116.4780,"free":True,"price":"免费","feeDesc":"免费","rating":4.4,"address":"朝阳区朝阳公园南路1号","city":"北京","district":"朝阳区","hours":"6:00-21:00","review":"朝阳公园免费球场，人多但氛围好","tags":["公园内","免费","灯光"],"status":"open","indoor":False,"hasLight":True},
        {"id":"23","name":"东单体育中心篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":39.9140,"lng":116.4240,"free":True,"price":"免费（分时段）","feeDesc":"免费（分时段）","rating":4.8,"address":"东城区崇文门内大街108号","city":"北京","district":"东城区","hours":"8:00-20:00","review":"北京最有名的街球场，周末全是人","tags":["知名球场","免费","街球文化"],"status":"open","indoor":False,"hasLight":True},
        {"id":"24","name":"地坛体育场足球场","type":"football","icon":"⚽","typeName":"足球","lat":39.9520,"lng":116.4170,"free":False,"price":"¥300/场/2小时","feeDesc":"300元/场/2小时","rating":4.3,"address":"东城区安定门外大街168号","city":"北京","district":"东城区","hours":"9:00-21:00","review":"标准场地，适合约战","tags":["标准场地","灯光","看台"],"status":"open","indoor":False,"hasLight":True},
        {"id":"25","name":"国家网球中心室外场","type":"tennis","icon":"🎾","typeName":"网球","lat":40.0040,"lng":116.3900,"free":False,"price":"¥60/小时","feeDesc":"60元/小时","rating":4.7,"address":"朝阳区林萃路国家网球中心","city":"北京","district":"朝阳区","hours":"8:00-22:00","review":"专业级别，中网比赛场地","tags":["专业场馆","灯光","停车方便"],"status":"open","indoor":False,"hasLight":True},
        # ===== 上海 =====
        {"id":"26","name":"徐家汇公园篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":31.1980,"lng":121.4380,"free":True,"price":"免费","feeDesc":"免费","rating":4.5,"address":"徐汇区肇嘉浜路889号","city":"上海","district":"徐汇区","hours":"6:00-21:00","review":"市中心免费球场，位置绝佳","tags":["市中心","免费","交通便利"],"status":"open","indoor":False,"hasLight":True},
        {"id":"27","name":"世纪公园篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":31.2130,"lng":121.5470,"free":True,"price":"免费","feeDesc":"免费","rating":4.3,"address":"浦东新区锦绣路1001号","city":"上海","district":"浦东新区","hours":"6:00-20:00","review":"浦东最大公园内的免费球场","tags":["公园内","免费","塑胶地面"],"status":"open","indoor":False,"hasLight":False},
        {"id":"28","name":"虹口足球场室外篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":31.2710,"lng":121.4790,"free":True,"price":"免费","feeDesc":"免费","rating":4.2,"address":"虹口区东江湾路444号","city":"上海","district":"虹口区","hours":"8:00-20:00","review":"虹口足球场旁，足球+篮球一站搞定","tags":["免费","灯光","地标旁"],"status":"open","indoor":False,"hasLight":True},
        {"id":"29","name":"上海体育场羽毛球馆","type":"badminton","icon":"🏸","typeName":"羽毛球","lat":31.1830,"lng":121.4380,"free":False,"price":"¥60/小时","feeDesc":"60元/小时","rating":4.7,"address":"徐汇区天钥桥路666号","city":"上海","district":"徐汇区","hours":"9:00-22:00","review":"八万人体育场内，专业级","tags":["室内","专业场馆","空调"],"status":"open","indoor":True,"hasLight":True},
        {"id":"30","name":"浦东足球场室外五人制","type":"football","icon":"⚽","typeName":"足球","lat":31.2340,"lng":121.5550,"free":False,"price":"¥150/场/小时","feeDesc":"150元/场/小时","rating":4.6,"address":"浦东新区金湘路1288号","city":"上海","district":"浦东新区","hours":"9:00-21:00","review":"新建场地，条件好","tags":["五人制","灯光","新建"],"status":"open","indoor":False,"hasLight":True},
        # ===== 杭州 =====
        {"id":"31","name":"西湖文化广场篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":30.2810,"lng":120.1670,"free":True,"price":"免费","feeDesc":"免费","rating":4.5,"address":"拱墅区西湖文化广场","city":"杭州","district":"拱墅区","hours":"6:00-21:00","review":"市中心免费球场，打完球逛西湖","tags":["市中心","免费","灯光"],"status":"open","indoor":False,"hasLight":True},
        {"id":"32","name":"黄龙体育中心室外篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":30.2710,"lng":120.1310,"free":True,"price":"免费（部分时段）","feeDesc":"免费（部分时段）","rating":4.6,"address":"西湖区黄龙路1号","city":"杭州","district":"西湖区","hours":"8:00-20:00","review":"黄龙体育中心配套设施，周末免费","tags":["地标","免费","标准场地"],"status":"open","indoor":False,"hasLight":True},
        {"id":"33","name":"杭州体育馆羽毛球场","type":"badminton","icon":"🏸","typeName":"羽毛球","lat":30.2840,"lng":120.1690,"free":False,"price":"¥40/小时","feeDesc":"40元/小时","rating":4.4,"address":"拱墅区体育场路169号","city":"杭州","district":"拱墅区","hours":"9:00-21:00","review":"市区方便，设施不错","tags":["室内","交通便利"],"status":"open","indoor":True,"hasLight":True},
        # ===== 成都 =====
        {"id":"34","name":"锦城湖公园篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":30.5750,"lng":104.0540,"free":True,"price":"免费","feeDesc":"免费","rating":4.4,"address":"武侯区锦城大道锦城湖公园","city":"成都","district":"武侯区","hours":"6:00-22:00","review":"锦城湖旁，环境超好！","tags":["公园内","免费","湖景"],"status":"open","indoor":False,"hasLight":True},
        {"id":"35","name":"东湖公园篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":30.6320,"lng":104.1000,"free":True,"price":"免费","feeDesc":"免费","rating":4.2,"address":"锦江区二环路东五段东湖公园","city":"成都","district":"锦江区","hours":"全天开放","review":"全天开放，随时可以来","tags":["公园内","免费","全天开放"],"status":"open","indoor":False,"hasLight":False},
        {"id":"36","name":"成都体育中心篮球场","type":"basketball","icon":"🏀","typeName":"篮球","lat":30.6600,"lng":104.0670,"free":False,"price":"¥10/人/次","feeDesc":"10元/人/次","rating":4.3,"address":"青羊区人民中路一段11号","city":"成都","district":"青羊区","hours":"9:00-21:00","review":"市中心老牌球场","tags":["市中心","灯光"],"status":"open","indoor":False,"hasLight":True},
    ]
    
    out_dir = os.path.join(os.path.dirname(__file__), 'data')
    os.makedirs(out_dir, exist_ok=True)
    
    path = os.path.join(out_dir, 'courts_data.json')
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(courts, f, ensure_ascii=False, indent=2)
    
    free_count = sum(1 for c in courts if c['free'])
    cities = set(c['city'] for c in courts)
    sports = set(c['type'] for c in courts)
    
    print(f'✅ 数据生成完成!')
    print(f'   总球场数: {len(courts)}')
    print(f'   免费: {free_count} | 收费: {len(courts) - free_count}')
    print(f'   覆盖城市: {len(cities)} ({", ".join(sorted(cities))})')
    print(f'   运动类型: {len(sports)} ({", ".join(sorted(sports))})')
    print(f'   保存至: {path}')

if __name__ == '__main__':
    generate_courts_json()

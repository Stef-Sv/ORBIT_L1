var wms_layers = [];


        var lyr__0 = new ol.layer.Tile({
            'title': 'Пустая',
            'type':'base',
            'opacity': 1.000000,
            
            
            source: new ol.source.XYZ({
            attributions: ' &middot; <a href="https://maps.stamen.com/">Map tiles by Stamen Design, under CC BY 3.0. Data by OpenStreetMap, under ODbL</a>',
                url: 'https://stamen-tiles.a.ssl.fastly.net/terrain/{z}/{x}/{y}.png'
            })
        });

        var lyr_OSM_1 = new ol.layer.Tile({
            'title': 'Карта OSM Темная',
            'type':'base',
            'opacity': 1.000000,
            
            
            source: new ol.source.XYZ({
            attributions: ' ',
                url: 'https://tile.jawg.io/jawg-dark/{z}/{x}/{y}.png?access-token=hSCOfdskLJPoUs8ldbgLBdS0WRonNAqIwKXLO6yqGw0vkjIm8hnk4imkqZErkLIX'
            })
        });

        var lyr_ESRIGray_2 = new ol.layer.Tile({
            'title': 'Карта ESRI Gray',
            'type':'base',
            'opacity': 1.000000,
            
            
            source: new ol.source.XYZ({
            attributions: ' ',
                url: 'https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}'
            })
        });

        var lyr_Google_3 = new ol.layer.Tile({
            'title': 'Космоснимки Google',
            'type':'base',
            'opacity': 1.000000,
            
            
            source: new ol.source.XYZ({
            attributions: ' &middot; <a href="https://www.google.at/permissions/geoguidelines/attr-guide.html">Map data ©2015 Google</a>',
                url: 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}'
            })
        });

        var lyr_OSMStandart_4 = new ol.layer.Tile({
            'title': 'Карта OSM Standart',
            'type':'base',
            'opacity': 1.000000,
            
            
            source: new ol.source.XYZ({
            attributions: ' ',
                url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
            })
        });
var format_TERRA_5 = new ol.format.GeoJSON();
var features_TERRA_5 = format_TERRA_5.readFeatures(json_TERRA_5, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_TERRA_5 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_TERRA_5.addFeatures(features_TERRA_5);
var lyr_TERRA_5 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_TERRA_5, 
                style: style_TERRA_5,
                popuplayertitle: "TERRA",
                interactive: true,
                title: '<img src="styles/legend/TERRA_5.png" /> TERRA'
            });
var format_ISS_6 = new ol.format.GeoJSON();
var features_ISS_6 = format_ISS_6.readFeatures(json_ISS_6, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:3857'});
var jsonSource_ISS_6 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_ISS_6.addFeatures(features_ISS_6);
var lyr_ISS_6 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_ISS_6, 
                style: style_ISS_6,
                popuplayertitle: "ISS",
                interactive: true,
                title: '<img src="styles/legend/ISS_6.png" /> ISS'
            });
var group_ISSTERRA25092026 = new ol.layer.Group({
                                layers: [lyr_TERRA_5,lyr_ISS_6,],
                                fold: "open",
                                title: "Орбиты ISS и TERRA 25-09-2026"});
var group_ = new ol.layer.Group({
                                layers: [lyr__0,lyr_OSM_1,lyr_ESRIGray_2,lyr_Google_3,lyr_OSMStandart_4,],
                                fold: "open",
                                title: "Карты-подложки"});

lyr__0.setVisible(false);lyr_OSM_1.setVisible(false);lyr_ESRIGray_2.setVisible(false);lyr_Google_3.setVisible(false);lyr_OSMStandart_4.setVisible(true);lyr_TERRA_5.setVisible(true);lyr_ISS_6.setVisible(true);
var layersList = [group_,group_ISSTERRA25092026];
lyr_TERRA_5.set('fieldAliases', {'Segment_ID': 'Segment_ID', 'Orbit_Num': 'Orbit_Num', 'Date_Time': 'Date_Time', 'Latitude': 'Latitude', 'Longitude': 'Longitude', 'Altitude': 'Altitude', 'Velocity': 'Velocity', 'Sun_Zenith': 'Sun_Zenith', 'Orbit_Incl': 'Orbit_Incl', });
lyr_ISS_6.set('fieldAliases', {'Segment_ID': 'Segment_ID', 'Orbit_Num': 'Orbit_Num', 'Date_Time': 'Date_Time', 'Latitude': 'Latitude', 'Longitude': 'Longitude', 'Altitude': 'Altitude', 'Velocity': 'Velocity', 'Sun_Zenith': 'Sun_Zenith', 'Orbit_Incl': 'Orbit_Incl', });
lyr_TERRA_5.set('fieldImages', {'Segment_ID': 'Range', 'Orbit_Num': 'Range', 'Date_Time': 'DateTime', 'Latitude': 'TextEdit', 'Longitude': 'TextEdit', 'Altitude': 'TextEdit', 'Velocity': 'TextEdit', 'Sun_Zenith': 'TextEdit', 'Orbit_Incl': 'TextEdit', });
lyr_ISS_6.set('fieldImages', {'Segment_ID': 'Range', 'Orbit_Num': 'Range', 'Date_Time': 'DateTime', 'Latitude': 'TextEdit', 'Longitude': 'TextEdit', 'Altitude': 'TextEdit', 'Velocity': 'TextEdit', 'Sun_Zenith': 'TextEdit', 'Orbit_Incl': 'TextEdit', });
lyr_TERRA_5.set('fieldLabels', {'Segment_ID': 'inline label - always visible', 'Orbit_Num': 'inline label - always visible', 'Date_Time': 'inline label - always visible', 'Latitude': 'inline label - always visible', 'Longitude': 'inline label - always visible', 'Altitude': 'inline label - always visible', 'Velocity': 'inline label - always visible', 'Sun_Zenith': 'no label', 'Orbit_Incl': 'inline label - always visible', });
lyr_ISS_6.set('fieldLabels', {'Segment_ID': 'inline label - always visible', 'Orbit_Num': 'inline label - always visible', 'Date_Time': 'inline label - always visible', 'Latitude': 'inline label - always visible', 'Longitude': 'inline label - always visible', 'Altitude': 'inline label - always visible', 'Velocity': 'inline label - always visible', 'Sun_Zenith': 'inline label - always visible', 'Orbit_Incl': 'inline label - always visible', });
lyr_ISS_6.on('precompose', function(evt) {
    evt.context.globalCompositeOperation = 'normal';
});
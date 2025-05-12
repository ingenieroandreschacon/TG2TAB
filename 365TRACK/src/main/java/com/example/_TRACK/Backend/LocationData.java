package com.example._TRACK.Backend;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Setter
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Entity
public class LocationData {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String serviceCode;

    private Double latitude;
    private Double longitude;
    private String address;
    private String town;
    private String state;
    private String district;
    private String suburb;
    private String direction;
    private String generationDate;
    private Long generationDateEpoch;
    private String recordDate;
    private Long recordDateEpoch;
    private String unifiedEventCode;
    private String description;
    private Integer speed;
    private Double odometer;
    private String temperature;
    private Integer ignition;
    private String deviceType;
    private String vehicleStatus;
    private String locationStatus;
    private Integer batteryLevel;
    private String customerPoint;
    private Double customerPointDistance;
    private String customerPointName;
    private Double samePlaceMinutes;
    // Campo adicional para saber cuándo se guardó
    private Instant registradoEn;


    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getServiceCode() { return serviceCode; }
    public void setServiceCode(String serviceCode) { this.serviceCode = serviceCode; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getTown() { return town; }
    public void setTown(String town) { this.town = town; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }

    public String getSuburb() { return suburb; }
    public void setSuburb(String suburb) { this.suburb = suburb; }

    public String getDirection() { return direction; }
    public void setDirection(String direction) { this.direction = direction; }

    public String getGenerationDate() { return generationDate; }
    public void setGenerationDate(String generationDate) { this.generationDate = generationDate; }

    public Long getGenerationDateEpoch() { return generationDateEpoch; }
    public void setGenerationDateEpoch(Long generationDateEpoch) { this.generationDateEpoch = generationDateEpoch; }

    public String getRecordDate() { return recordDate; }
    public void setRecordDate(String recordDate) { this.recordDate = recordDate; }

    public Long getRecordDateEpoch() { return recordDateEpoch; }
    public void setRecordDateEpoch(Long recordDateEpoch) { this.recordDateEpoch = recordDateEpoch; }

    public String getUnifiedEventCode() { return unifiedEventCode; }
    public void setUnifiedEventCode(String unifiedEventCode) { this.unifiedEventCode = unifiedEventCode; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Integer getSpeed() { return speed; }
    public void setSpeed(Integer speed) { this.speed = speed; }

    public Double getOdometer() { return odometer; }
    public void setOdometer(Double odometer) { this.odometer = odometer; }

    public String getTemperature() { return temperature; }
    public void setTemperature(String temperature) { this.temperature = temperature; }

    public Integer getIgnition() { return ignition; }
    public void setIgnition(Integer ignition) { this.ignition = ignition; }

    public String getDeviceType() { return deviceType; }
    public void setDeviceType(String deviceType) { this.deviceType = deviceType; }

    public String getVehicleStatus() { return vehicleStatus; }
    public void setVehicleStatus(String vehicleStatus) { this.vehicleStatus = vehicleStatus; }

    public String getLocationStatus() { return locationStatus; }
    public void setLocationStatus(String locationStatus) { this.locationStatus = locationStatus; }

    public Integer getBatteryLevel() { return batteryLevel; }
    public void setBatteryLevel(Integer batteryLevel) { this.batteryLevel = batteryLevel; }

    public String getCustomerPoint() { return customerPoint; }
    public void setCustomerPoint(String customerPoint) { this.customerPoint = customerPoint; }

    public Double getCustomerPointDistance() { return customerPointDistance; }
    public void setCustomerPointDistance(Double customerPointDistance) { this.customerPointDistance = customerPointDistance; }

    public String getCustomerPointName() { return customerPointName; }
    public void setCustomerPointName(String customerPointName) { this.customerPointName = customerPointName; }

    public Double getSamePlaceMinutes() { return samePlaceMinutes; }
    public void setSamePlaceMinutes(Double samePlaceMinutes) { this.samePlaceMinutes = samePlaceMinutes; }


    public void setGenerationDateGMT(String generationDateGMT) {
    }

    public void setGenerationDateEpochGMT(long generationDateEpochGMT) {
    }
    public Instant getRegistradoEn() {
        return registradoEn;
    }

    public void setRegistradoEn(Instant registradoEn) {
        this.registradoEn = registradoEn;
    }

}


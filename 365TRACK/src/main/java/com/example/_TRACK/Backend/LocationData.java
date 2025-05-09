package com.example._TRACK.Backend;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "LocationData")
public class LocationData {

    @Id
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

    // Getter y Setter para serviceCode
    public String getServiceCode() {
        return serviceCode;
    }

    public void setServiceCode(String serviceCode) {
        this.serviceCode = serviceCode;
    }

    // Getter y Setter para latitude
    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    // Getter y Setter para longitude
    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    // Getter y Setter para address
    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    // Getter y Setter para town
    public String getTown() {
        return town;
    }

    public void setTown(String town) {
        this.town = town;
    }

    // Getter y Setter para state
    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    // Getter y Setter para district
    public String getDistrict() {
        return district;
    }

    public void setDistrict(String district) {
        this.district = district;
    }

    // Getter y Setter para suburb
    public String getSuburb() {
        return suburb;
    }

    public void setSuburb(String suburb) {
        this.suburb = suburb;
    }

    // Getter y Setter para direction
    public String getDirection() {
        return direction;
    }

    public void setDirection(String direction) {
        this.direction = direction;
    }

    // Getter y Setter para generationDate
    public String getGenerationDate() {
        return generationDate;
    }

    public void setGenerationDate(String generationDate) {
        this.generationDate = generationDate;
    }

    // Getter y Setter para generationDateEpoch
    public Long getGenerationDateEpoch() {
        return generationDateEpoch;
    }

    public void setGenerationDateEpoch(Long generationDateEpoch) {
        this.generationDateEpoch = generationDateEpoch;
    }

    // Getter y Setter para recordDate
    public String getRecordDate() {
        return recordDate;
    }

    public void setRecordDate(String recordDate) {
        this.recordDate = recordDate;
    }

    // Getter y Setter para recordDateEpoch
    public Long getRecordDateEpoch() {
        return recordDateEpoch;
    }

    public void setRecordDateEpoch(Long recordDateEpoch) {
        this.recordDateEpoch = recordDateEpoch;
    }

    // Getter y Setter para unifiedEventCode
    public String getUnifiedEventCode() {
        return unifiedEventCode;
    }

    public void setUnifiedEventCode(String unifiedEventCode) {
        this.unifiedEventCode = unifiedEventCode;
    }

    // Getter y Setter para description
    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    // Getter y Setter para speed
    public Integer getSpeed() {
        return speed;
    }

    public void setSpeed(Integer speed) {
        this.speed = speed;
    }

    // Getter y Setter para odometer
    public Double getOdometer() {
        return odometer;
    }

    public void setOdometer(Double odometer) {
        this.odometer = odometer;
    }

    // Getter y Setter para temperature
    public String getTemperature() {
        return temperature;
    }

    public void setTemperature(String temperature) {
        this.temperature = temperature;
    }

    // Getter y Setter para ignition
    public Integer getIgnition() {
        return ignition;
    }

    public void setIgnition(Integer ignition) {
        this.ignition = ignition;
    }

    // Getter y Setter para deviceType
    public String getDeviceType() {
        return deviceType;
    }

    public void setDeviceType(String deviceType) {
        this.deviceType = deviceType;
    }

    // Getter y Setter para vehicleStatus
    public String getVehicleStatus() {
        return vehicleStatus;
    }

    public void setVehicleStatus(String vehicleStatus) {
        this.vehicleStatus = vehicleStatus;
    }

    // Getter y Setter para locationStatus
    public String getLocationStatus() {
        return locationStatus;
    }

    public void setLocationStatus(String locationStatus) {
        this.locationStatus = locationStatus;
    }

    // Getter y Setter para batteryLevel
    public Integer getBatteryLevel() {
        return batteryLevel;
    }

    public void setBatteryLevel(Integer batteryLevel) {
        this.batteryLevel = batteryLevel;
    }

    // Getter y Setter para customerPoint
    public String getCustomerPoint() {
        return customerPoint;
    }

    public void setCustomerPoint(String customerPoint) {
        this.customerPoint = customerPoint;
    }

    // Getter y Setter para customerPointDistance
    public Double getCustomerPointDistance() {
        return customerPointDistance;
    }

    public void setCustomerPointDistance(Double customerPointDistance) {
        this.customerPointDistance = customerPointDistance;
    }

    // Getter y Setter para customerPointName
    public String getCustomerPointName() {
        return customerPointName;
    }

    public void setCustomerPointName(String customerPointName) {
        this.customerPointName = customerPointName;
    }

    // Getter y Setter para samePlaceMinutes
    public Double getSamePlaceMinutes() {
        return samePlaceMinutes;
    }

    public void setSamePlaceMinutes(Double samePlaceMinutes) {
        this.samePlaceMinutes = samePlaceMinutes;
    }
}

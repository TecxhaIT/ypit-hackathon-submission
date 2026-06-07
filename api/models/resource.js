'use strict';
 
  const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class resource extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      resource.belongsTo(models.academic_calendar,{foreignKey:'acad_year_id',onDelete:'SET NULL'})
      resource.belongsTo(models.subjects,{foreignKey:'subject_id',onDelete:'SET NULL'})
      resource.belongsTo(models.grade_levels,{foreignKey:'my_class_id',onDelete:"SET NULL"})
      resource.belongsTo(models.users,{foreignKey:'added_by',onDelete:'SET NULL'})
      this.hasOne(models.resource_info,{foreignKey:'resource_id'})
    }
  }
  resource.init({
    title: DataTypes.STRING,
    resource_type: DataTypes.INTEGER,
    description: DataTypes.STRING,
    school_id: DataTypes.INTEGER,
    my_class_id:DataTypes.INTEGER,
    acad_year_id: DataTypes.INTEGER,
    marking_period_id: DataTypes.INTEGER,
    subject_id: DataTypes.INTEGER,
    added_by: DataTypes.INTEGER,
    filename: DataTypes.STRING,
    image: DataTypes.STRING,
    owner_id:DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'resource',
    tableName: "resources"

  });
return resource;
}
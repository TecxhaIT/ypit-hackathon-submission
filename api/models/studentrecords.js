'use strict';
const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class StudentRecords extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.schools,{foreignKey:"school_id",onDelete:"SET NULL"})
      this.belongsTo(models.SchoolOwner,{foreignKey:"owner_id",onDelete:"SET NULL"})
      this.belongsTo(models.users,{foreignKey:"user_id"})
      this.belongsTo(models.users,{foreignKey:"my_parent_id",as:'parent'})
      this.belongsTo(models.grade_levels,{foreignKey:"my_class_id",onDelete:"SET NULL"})
      this.belongsTo(models.sections,{foreignKey:"section_id",onDelete:"SET NULL"})
      this.belongsTo(models.dorms,{foreignKey:"dorm_id",onDelete:"SET NULL"})
      this.belongsTo(models.academic_calendar,{foreignKey:"acad_year_id",onDelete:"SET NULL"})
      this.hasMany(models.Marks,{foreignKey:"student_id"})
      this.hasMany(models.student_has_subjects,{foreignKey:'student_id'})
    }
  }
  StudentRecords.init({
    school_id: DataTypes.INTEGER,
    user_id: DataTypes.INTEGER,
    my_class_id: DataTypes.INTEGER,
    section_id: DataTypes.INTEGER,
    adm_no: DataTypes.STRING,
    my_parent_id: DataTypes.INTEGER,
    dorm_id: DataTypes.INTEGER,
    dorm_room_no: DataTypes.STRING,
    acad_year_id: DataTypes.INTEGER,
    house: DataTypes.STRING,
    age: DataTypes.INTEGER,
    year_admitted: DataTypes.STRING,
    grad: DataTypes.INTEGER,
    grad_date: DataTypes.DATE,
    owner_id:DataTypes.INTEGER,
    branch_id:DataTypes.INTEGER,    
  }, {
    sequelize,
    modelName: 'StudentRecords',
    tableName: "StudentRecords"

  });
return StudentRecords;
}